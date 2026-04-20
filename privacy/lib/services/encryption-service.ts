import crypto from 'crypto';

/**
 * EncryptionService - Handles AES-256-GCM encryption/decryption with user-based key derivation
 * 
 * Security Features:
 * - AES-256-GCM encryption
 * - User ID-based key derivation using PBKDF2
 * - Unique salt per user
 * - Random IV for each encryption
 * - Authentication tags for integrity
 * - Seamless encryption without password prompts
 */
export class EncryptionService {
  private readonly ALGORITHM = 'aes-256-gcm';
  private readonly KEY_LENGTH = 32; // 256 bits
  private readonly IV_LENGTH = 16; // 128 bits
  private readonly SALT_LENGTH = 32; // 256 bits
  private readonly TAG_LENGTH = 16; // 128 bits
  private readonly PBKDF2_ITERATIONS = 100000; // OWASP recommendation

  /**
   * Generate a random salt for user-based encryption
   */
  generateSalt(): string {
    return crypto.randomBytes(this.SALT_LENGTH).toString('hex');
  }

  /**
   * Derive encryption key from user ID and salt using PBKDF2
   * Uses the user's Clerk ID as the basis for encryption
   */
  private deriveKey(userId: string, salt: string): Buffer {
    // Use environment secret + user ID for key derivation
    const masterKey = process.env.ENCRYPTION_MASTER_KEY || 'default-master-key-change-in-production';
    const keyMaterial = `${masterKey}:${userId}`;
    
    return crypto.pbkdf2Sync(
      keyMaterial,
      Buffer.from(salt, 'hex'),
      this.PBKDF2_ITERATIONS,
      this.KEY_LENGTH,
      'sha256'
    );
  }

  /**
   * Encrypt data using user-based encryption
   * @param data - Data to encrypt
   * @param userId - User's Clerk ID
   * @param salt - Salt for key derivation
   * @returns Encrypted data with IV and auth tag
   */
  encrypt(data: string, userId: string, salt: string): string {
    try {
      // Derive key from user ID
      const key = this.deriveKey(userId, salt);
      
      // Generate random IV
      const iv = crypto.randomBytes(this.IV_LENGTH);
      
      // Create cipher
      const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);
      
      // Encrypt data
      let encrypted = cipher.update(data, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      // Get authentication tag
      const authTag = cipher.getAuthTag();
      
      // Combine IV + encrypted data + auth tag
      return iv.toString('hex') + ':' + encrypted + ':' + authTag.toString('hex');
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt data using user-based encryption
   * @param encryptedData - Encrypted data with IV and auth tag
   * @param userId - User's Clerk ID
   * @param salt - Salt for key derivation
   * @returns Decrypted data
   */
  decrypt(encryptedData: string, userId: string, salt: string): string {
    try {
      // Split IV, encrypted data, and auth tag
      const parts = encryptedData.split(':');
      if (parts.length !== 3) {
        throw new Error('Invalid encrypted data format');
      }
      
      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];
      const authTag = Buffer.from(parts[2], 'hex');
      
      // Derive key from user ID
      const key = this.deriveKey(userId, salt);
      
      // Create decipher
      const decipher = crypto.createDecipheriv(this.ALGORITHM, key, iv);
      decipher.setAuthTag(authTag);
      
      // Decrypt data
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt data - user authentication error');
    }
  }

  /**
   * Encrypt an object using user-based encryption
   */
  encryptObject<T>(obj: T, userId: string, salt: string): string {
    const jsonString = JSON.stringify(obj);
    return this.encrypt(jsonString, userId, salt);
  }

  /**
   * Decrypt an object using user-based encryption
   */
  decryptObject<T>(encryptedData: string, userId: string, salt: string): T {
    const jsonString = this.decrypt(encryptedData, userId, salt);
    return JSON.parse(jsonString) as T;
  }

  /**
   * Hash a string for verification (not for encryption!)
   * Used for data integrity checks
   */
  hashString(input: string): string {
    return crypto.createHash('sha256').update(input).digest('hex');
  }

  /**
   * Verify a string against a hash
   */
  verifyHash(input: string, hash: string): boolean {
    return this.hashString(input) === hash;
  }

  /**
   * Re-encrypt data with new user context (for user ID changes)
   */
  reEncryptForUser(
    encryptedData: string,
    oldUserId: string,
    newUserId: string,
    salt: string
  ): string {
    // Decrypt with old user ID
    const decrypted = this.decrypt(encryptedData, oldUserId, salt);
    
    // Re-encrypt with new user ID
    return this.encrypt(decrypted, newUserId, salt);
  }
}

// Singleton instance
export const encryptionService = new EncryptionService();
