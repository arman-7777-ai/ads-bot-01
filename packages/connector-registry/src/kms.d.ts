export interface IEncryptedData {
    cipherText: string;
    iv: string;
    authTag: string;
    algorithm: string;
}
/**
 * KMS Envelope Encryption Provider using AES-256-GCM
 */
export declare class KMSEnveloper {
    private static readonly ALGORITHM;
    /**
     * Encrypts plain text credentials using AES-256-GCM.
     */
    static encrypt(plainText: string, masterKeySecret: string): IEncryptedData;
    /**
     * Decrypts encrypted credentials using AES-256-GCM.
     */
    static decrypt(encryptedData: IEncryptedData, masterKeySecret: string): string;
}
//# sourceMappingURL=kms.d.ts.map