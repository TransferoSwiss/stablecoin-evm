import * as fs from 'fs';
import { getSecret } from './keyVault';
import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { SignerWithAddress } from '@nomiclabs/hardhat-ethers/signers';

interface StringDictionary {
    [key: string]: any;
}

type RoleConfiguration = {
    minter: string;
    admin: string
}

type TokenConfig = {
    name: string;
    symbol: string;
    currency: string;
    decimals: number;
};

export const readJsonFile = (filePath: string): StringDictionary => {
    if (!fs.existsSync(filePath)) {
        throw Error(`File on path ${filePath} does not exist`)
    }
    const jsonString = fs.readFileSync(filePath, 'utf-8');

    const jsonObject = JSON.parse(jsonString);

    return jsonObject as StringDictionary;
}

export const getRoleConfigurationByNetwork = (network: string): RoleConfiguration => {
    const path = "./.private/stablecoinsRolesConfiguration.json";
    const jsonFile = readJsonFile(path);
    const networkConfig = jsonFile[network];
    if (!networkConfig) {
        throw Error(`Roles configuration for network ${network} does not exist`);
    }
    return networkConfig;
}

export const getSignerFromKv = async (hre: HardhatRuntimeEnvironment ,tokenSymbol: string): Promise<SignerWithAddress> => {
    const secretName = `DeployerPrivateKey-${tokenSymbol}`;
    const privateKey = await getSecret(secretName);

    // @ts-ignore
    return new hre.ethers.Wallet(privateKey, hre.ethers.provider);
}

export const tokens: Record<string, TokenConfig> = {
    "BRZ": {
        name: "BRZ Token",
        symbol: "BRZ",
        currency: "BRZ Token",
        decimals: 18
    },
    "ARZ": {
        name: "ARZ Token",
        symbol: "ARZ",
        currency: "ARZ Token",
        decimals: 18
    },
    "CLZ": {
        name: "CLZ Token",
        symbol: "CLZ",
        currency: "CLZ Token",
        decimals: 18
    },
    "TEST": {
        name: "TEST Token",
        symbol: "TEST",
        currency: "TEST Token",
        decimals: 18
    }
};

module.exports = {
    readJsonFile, getRoleConfigurationByNetwork, getSignerFromKv, tokens
}