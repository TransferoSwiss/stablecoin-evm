import { HardhatRuntimeEnvironment } from "hardhat/types";
import { Wallet } from "ethers";
import SafeApiKit from '@safe-global/api-kit'
import Safe from '@safe-global/protocol-kit'
import {
    MetaTransactionData,
    OperationType
} from '@safe-global/safe-core-sdk-types'

/**
 * Proposes a transaction to a Safe wallet.
 *
 * @param hre - The Hardhat runtime environment.
 * @param safeAddress - The address of the Safe wallet.
 * @param toAddress - The address of the contract to interact with.
 * @param callData - The encoded function call data.
 * @param signerWallet - The wallet of the signer proposing the transaction.
 * @param waitForConfirmation - If true, waits for the transaction to be confirmed and logs updates.
 * @param confirmations - The number of confirmations to wait for if waitForConfirmation is true.
 * @param replaceLastPendingTx - If true, replaces a pending transaction with the same data.
 * @returns An object containing the Safe transaction hash and the transaction hash if waitForConfirmation is true.
 */
export const proposeTransaction = async (
    hre: HardhatRuntimeEnvironment,
    safeAddress: string,
    toAddress: string,
    callData: string,
    signerWallet: Wallet,
    waitForConfirmation: boolean = false,
    confirmations: number = 1,
    replaceLastPendingTx: boolean = false
): Promise<{ safeTxHash: string; txHash: string | undefined }> => {
    const network = await hre.ethers.provider.getNetwork();

    const apiKit = getSafeApiKit(network.chainId);
    
    const protocolKitOwner = await Safe.init({
        provider: hre.network.provider,
        signer: signerWallet.privateKey,
        safeAddress: safeAddress
    });
    
    const safeTransactionData: MetaTransactionData = {
        to: toAddress,
        value: "0",
        data: callData,
        operation: OperationType.Call
    };

    let safeTxHash: string;
    
    // Check if transaction with same data already exists
    const pendingTransactions = await apiKit.getPendingTransactions(safeAddress);
    let nonce = await apiKit.getNextNonce(safeAddress);
    if (replaceLastPendingTx && pendingTransactions.results.length > 0) {
        nonce = pendingTransactions.results[pendingTransactions.results.length - 1].nonce;
    }
    const existingTx = pendingTransactions.results.find(tx => 
        tx.data === safeTransactionData.data && tx.to.toLowerCase() === safeTransactionData.to.toLowerCase() && tx.nonce === nonce
    );
    if (existingTx) {
        console.log(`Transaction already exists. SafeTxHash: ${existingTx.safeTxHash}`);
        safeTxHash = existingTx.safeTxHash;
    } else {
        console.log(`Creating transaction with nonce: ${nonce}`);
        let safeTransaction = await protocolKitOwner.createTransaction({
            transactions: [safeTransactionData],
            options: {
                nonce: nonce
            }
        });
        
        safeTxHash = await protocolKitOwner.getTransactionHash(safeTransaction);
    
        const signature = await protocolKitOwner.signHash(safeTxHash);
    
        const senderAddress = await signerWallet.getAddress();
    
        // Propose transaction to the service
        await apiKit.proposeTransaction({
            safeAddress: safeAddress,
            safeTransactionData: safeTransaction.data,
            safeTxHash,
            senderAddress: senderAddress,
            senderSignature: signature.data
        });
    
        console.log(`Transaction proposed. SafeTxHash: ${safeTxHash}`);
    }

    const txHash = waitForConfirmation ? await waitForSafeTxConfirmation(hre, safeTxHash, confirmations) : undefined;
    return { safeTxHash, txHash };
};

/**
 * Waits for the Safe transaction to be confirmed and logs updates.
 *
 * @param hre - The Hardhat runtime environment.
 * @param safeTxHash - The Safe transaction hash.
 * @param confirmations - The number of confirmations to wait for if waitForConfirmation is true.
 * @returns The transaction hash if the transaction is confirmed.
 */
export const waitForSafeTxConfirmation = async (
    hre: HardhatRuntimeEnvironment,
    safeTxHash: string,
    confirmations: number = 1
): Promise<string> => {
    const apiKit = getSafeApiKit((await hre.ethers.provider.getNetwork()).chainId);

    let isConfirmed = false;
    let transactionHash: string | undefined;
    let previousConfirmationCount = 0;
    let previousLog = false;
    let previousLog2 = false;
    let previousLog3 = false;

    while (!isConfirmed) {
        const transactionDetails = await apiKit.getTransaction(safeTxHash);
        const confirmations = transactionDetails.confirmations;

        if (confirmations) {
            const currentConfirmationCount = confirmations.length;
            if (currentConfirmationCount !== previousConfirmationCount) {
                console.log(`Current confirmations: ${currentConfirmationCount}/${transactionDetails.confirmationsRequired}`);
                confirmations.forEach((confirmation, index) => {
                    console.log(`Signer ${index + 1}: ${confirmation.owner}`);
                });
                previousConfirmationCount = currentConfirmationCount;
                previousLog2 = false;
                previousLog3 = false;
                console.log();
            }
        } else if (previousConfirmationCount !== 0) {
            console.log(`No confirmations yet.`);
            previousConfirmationCount = 0;
        }
        if (transactionDetails.isExecuted) {
            transactionHash = transactionDetails.transactionHash;
            console.log(`Transaction executed. Hash: ${transactionHash}`);
            isConfirmed = true;
        } else if (transactionDetails.isSuccessful === false) {
            console.log(`Transaction was rejected.`);
            isConfirmed = true;
        } else {
            if (transactionDetails.confirmationsRequired === previousConfirmationCount) {
                if (!previousLog3) {
                    console.log(`Transaction has received all required confirmations and is awaiting execution.`);
                    console.log();
                    previousLog3 = true;
                }
            } else if (previousConfirmationCount === 0 && !previousLog) {
                console.log(`Waiting for ${transactionDetails.confirmationsRequired} confirmation(s)...`);
                console.log();
                previousLog = true;
            } else if (previousConfirmationCount !== 0 && !previousLog2) {
                console.log(`Waiting for ${transactionDetails.confirmationsRequired - previousConfirmationCount} more confirmation(s)...`);
                console.log();
                previousLog2 = true;
            }
            // Wait for 3 seconds before checking again
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }
    if (transactionHash) {
        console.log(`Waiting for ${confirmations} block confirmation(s) on the network...`);
        await hre.ethers.provider.waitForTransaction(transactionHash, confirmations);
    }
    return transactionHash!;
};

/**
 * Checks if a Safe wallet has a pending transaction with a specific function signature.
 *
 * @param hre - The Hardhat runtime environment.
 * @param safeAddress - The address of the Safe wallet.
 * @param toAddress - The target contract address.
 * @param functionSignature - The function signature to check for.
 * @returns Object containing whether there's a pending transaction and its data if found.
 */
export const hasPendingTransactionWithSignature = async (
    hre: HardhatRuntimeEnvironment,
    safeAddress: string,
    toAddress: string,
    functionSignature: string
): Promise<{ hasPendingTx: boolean; pendingTxData?: string }> => {
    const network = await hre.ethers.provider.getNetwork();
    const apiKit = getSafeApiKit(network.chainId);
    
    const normalizedSignature = functionSignature.startsWith('0x') 
        ? functionSignature 
        : `0x${functionSignature}`;
    
    const pendingTransactions = await apiKit.getPendingTransactions(safeAddress);
    
    const pendingTx = pendingTransactions.results.find(tx => 
        tx.to.toLowerCase() === toAddress.toLowerCase() && 
        tx.data?.startsWith(normalizedSignature) &&
        !tx.isExecuted &&
        tx.isSuccessful !== false
    );

    return pendingTx 
        ? { hasPendingTx: true, pendingTxData: pendingTx.data }
        : { hasPendingTx: false };
};


function getSafeApiKit(chainId: number) {
    let txServiceUrl: string | undefined;
    if (chainId === 1284) { // moonbeam
        txServiceUrl = 'https://transaction.multisig.moonbeam.network/api';
    } else {
        txServiceUrl = undefined;
    }
    return new SafeApiKit({
        chainId: BigInt(chainId),
        txServiceUrl: txServiceUrl
    });
}

module.exports = {
    proposeTransaction, 
    waitForSafeTxConfirmation,
    hasPendingTransactionWithSignature
}