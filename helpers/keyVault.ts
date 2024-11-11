import { DefaultAzureCredential } from "@azure/identity";
import { SecretClient } from "@azure/keyvault-secrets";

export const getSecret = async (secretName: string): Promise<string> => {
    const vaultName = process.env.AZURE_KEYVAULT_NAME;

    if (!vaultName) {
        throw Error(`Secret ${secretName} not found in Azure Key Vault`);
    }

    // Construct the Key Vault URL and create a client to retrieve the secret
    const vaultUrl = `https://${vaultName}.vault.azure.net`;
    const credential = new DefaultAzureCredential();
    const client = new SecretClient(vaultUrl, credential);

    // Retrieve the private key from Azure Key Vault
    const secret = await client.getSecret(secretName);
    const secretValue = secret.value;

    if (!secretValue) {
        throw Error(`Secret ${secretName} not found in Azure Key Vault`);
    }
    return secretValue;
}

module.exports = {
    getSecret,
}