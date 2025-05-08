import * as fs from 'fs';
// import { getSecret } from './keyVault';
// import { HardhatRuntimeEnvironment } from 'hardhat/types';
// import { Wallet } from "ethers";
import readline from 'readline';
import axios from 'axios';

interface StringDictionary {
    [key: string]: any;
}

export class RoleConfiguration {
    network: string = '';
    minter: string = '';
    admin: string = '';
    isSafe: boolean = false;
    tag: string | null = null;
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

// export const getRoleConfigurationByNetwork = (network: string): RoleConfiguration => {

//     const path = "./.private/stablecoinsRolesConfiguration.json";
//     const jsonFile = readJsonFile(path);
//     const networkConfig: RoleConfiguration = jsonFile[network];
//     if (!networkConfig) {
//         throw Error(`Roles configuration for network ${network} does not exist`);
//     }
//     return networkConfig;
// }

/**
 * Fetches the role configuration by network from a public Azure Blob Storage URL.
 *
 * @param networkName - The name of the network.
 * @returns The role configuration for the specified network.
 */
export const getRoleConfigurationByNetwork = async (networkName: string, tag: string | null = null): Promise<RoleConfiguration> => {
    try {
        const blobUrl = process.env.ROLE_CONFIGURATION_BLOB_URL as string;
        const response = await axios.get(blobUrl);
        const stablecoinsRolesConfiguration = response.data;
        
        const networkConfig: RoleConfiguration = stablecoinsRolesConfiguration.find(
            (config: RoleConfiguration) => 
                config.network === networkName && (tag == null ? true : config.tag === tag)
        );
        if (!networkConfig) {
            throw Error(`Roles configuration for network ${networkName} does not exist`);
        }
        return networkConfig;
    } catch (error) {
        console.error("Error fetching role configuration:", error);
        throw new Error("Failed to fetch role configuration from Azure Blob Storage.");
    }
};

// export const getSignerFromKv = async (hre: HardhatRuntimeEnvironment, tokenSymbol: string): Promise<Wallet> => {
//     const secretName = `DeployerPrivateKey-${tokenSymbol}`;
//     const privateKey = await getSecret(secretName);

//     return new Wallet(privateKey);
// }


/**
 * Prompts the user with a yes/no question and returns a boolean indicating the user's response.
 *
 * @param questionMessage - The question to present to the user.
 * @returns A promise that resolves to `true` if the user answers 'y' (case insensitive), and `false` otherwise.
 */
export async function confirmOperation(questionMessage: string): Promise<boolean> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const question = (text: string): Promise<string> => {
        return new Promise<string>((resolve) => {
            rl.question(text, (answer: string) => {
                resolve(answer);
            });
        });
    };

    const answer = await question(questionMessage);

    rl.close();

    return answer.toLowerCase() === 'y';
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
    "RUBZ": {
        name: "RUBZ Token",
        symbol: "RUBZ",
        currency: "RUBZ Token",
        decimals: 18
    },
    "RNDZ": {
        name: "RNDZ Token",
        symbol: "RNDZ",
        currency: "RNDZ Token",
        decimals: 18
    },
    "HKDZ": {
        name: "HKDZ Token",
        symbol: "HKDZ",
        currency: "HKDZ Token",
        decimals: 18
    },
    "UAEZ": {
        name: "UAEZ Token",
        symbol: "UAEZ",
        currency: "UAEZ Token",
        decimals: 18
    },
    "INRZ": {
        name: "INRZ Token",
        symbol: "INRZ",
        currency: "INRZ Token",
        decimals: 18
    },
    "EGPZ": {
        name: "EGPZ Token",
        symbol: "EGPZ",
        currency: "EGPZ Token",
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
    readJsonFile, getRoleConfigurationByNetwork, confirmOperation, tokens
}