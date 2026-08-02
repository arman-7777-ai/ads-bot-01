import { z } from 'zod';
import { ValidationError } from './errors.js';

/**
 * METAOS Environment Variable Validation Schema
 * Validates all required environment variables at application startup.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.string().transform((val: string) => parseInt(val, 10)).default('3000'),
  DATABASE_URL: z.string().url({ message: 'DATABASE_URL must be a valid PostgreSQL connection string' }),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1, { message: 'Clerk Publishable Key is required' }),
  CLERK_SECRET_KEY: z.string().min(1, { message: 'Clerk Secret Key is required' }),
  OPENAI_API_KEY: z.string().min(1, { message: 'OpenAI API Key is required' }),
  SHOPIFY_API_KEY: z.string().optional(),
  SHOPIFY_API_SECRET: z.string().optional(),
  META_APP_ID: z.string().optional(),
  META_APP_SECRET: z.string().optional(),
  KMS_MASTER_KEY_SECRET: z.string().min(32, { message: 'KMS Secret must be at least 32 characters' }).default('default_dev_kms_master_key_secret_32bytes!!')
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validates process.env against envSchema.
 * Throws typed ValidationError on invalid schema.
 */
export function validateEnv(customEnv?: Record<string, string | undefined>): Env {
  const targetEnv = customEnv || process.env;
  const result = envSchema.safeParse(targetEnv);

  if (!result.success) {
    const issueMessages = result.error.issues.map((i: z.ZodIssue) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new ValidationError(`Environment variable validation failed: ${issueMessages}`, {
      issues: result.error.issues
    });
  }

  return result.data;
}
