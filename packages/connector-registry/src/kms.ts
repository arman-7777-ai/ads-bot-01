import crypto from 'node:crypto';
import { MetaOSError } from '@metaos/core';

export interface IEncryptedData {
  cipherText: string;
  iv: string;
  authTag: string;
  algorithm: string;
}

/**
 * KMS Envelope Encryption Provider using AES-256-GCM
 */
export class KMSEnveloper {
  private static readonly ALGORITHM = 'aes-256-gcm';

  /**
   * Encrypts plain text credentials using AES-256-GCM.
   */
  public static encrypt(plainText: string, masterKeySecret: string): IEncryptedData {
    if (!masterKeySecret || masterKeySecret.length < 32) {
      throw new MetaOSError('KMS Encryption Error: Master Key Secret must be at least 32 characters', 'INVALID_KMS_KEY', 400);
    }

    const key = crypto.scryptSync(masterKeySecret, 'metaos_kms_salt', 32);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);

    let cipherText = cipher.update(plainText, 'utf8', 'hex');
    cipherText += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    return {
      cipherText,
      iv: iv.toString('hex'),
      authTag,
      algorithm: this.ALGORITHM
    };
  }

  /**
   * Decrypts encrypted credentials using AES-256-GCM.
   */
  public static decrypt(encryptedData: IEncryptedData, masterKeySecret: string): string {
    if (!masterKeySecret || masterKeySecret.length < 32) {
      throw new MetaOSError('KMS Decryption Error: Master Key Secret must be at least 32 characters', 'INVALID_KMS_KEY', 400);
    }

    const key = crypto.scryptSync(masterKeySecret, 'metaos_kms_salt', 32);
    const iv = Buffer.from(encryptedData.iv, 'hex');
    const authTag = Buffer.from(encryptedData.authTag, 'hex');
    const decipher = crypto.createDecipheriv(this.ALGORITHM, key, iv);

    decipher.setAuthTag(authTag);

    let plainText = decipher.update(encryptedData.cipherText, 'hex', 'utf8');
    plainText += decipher.final('utf8');
    return plainText;
  }
}
