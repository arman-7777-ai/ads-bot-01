import { z } from 'zod';
/**
 * METAOS Environment Variable Validation Schema
 * Validates all required environment variables at application startup.
 */
export declare const envSchema: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<["development", "staging", "production", "test"]>>;
    PORT: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    DATABASE_URL: z.ZodString;
    REDIS_URL: z.ZodDefault<z.ZodString>;
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.ZodString;
    CLERK_SECRET_KEY: z.ZodString;
    OPENAI_API_KEY: z.ZodString;
    SHOPIFY_API_KEY: z.ZodOptional<z.ZodString>;
    SHOPIFY_API_SECRET: z.ZodOptional<z.ZodString>;
    META_APP_ID: z.ZodOptional<z.ZodString>;
    META_APP_SECRET: z.ZodOptional<z.ZodString>;
    KMS_MASTER_KEY_SECRET: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    NODE_ENV: "development" | "staging" | "production" | "test";
    PORT: number;
    DATABASE_URL: string;
    REDIS_URL: string;
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string;
    CLERK_SECRET_KEY: string;
    OPENAI_API_KEY: string;
    KMS_MASTER_KEY_SECRET: string;
    SHOPIFY_API_KEY?: string | undefined;
    SHOPIFY_API_SECRET?: string | undefined;
    META_APP_ID?: string | undefined;
    META_APP_SECRET?: string | undefined;
}, {
    DATABASE_URL: string;
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string;
    CLERK_SECRET_KEY: string;
    OPENAI_API_KEY: string;
    NODE_ENV?: "development" | "staging" | "production" | "test" | undefined;
    PORT?: string | undefined;
    REDIS_URL?: string | undefined;
    SHOPIFY_API_KEY?: string | undefined;
    SHOPIFY_API_SECRET?: string | undefined;
    META_APP_ID?: string | undefined;
    META_APP_SECRET?: string | undefined;
    KMS_MASTER_KEY_SECRET?: string | undefined;
}>;
export type Env = z.infer<typeof envSchema>;
/**
 * Validates process.env against envSchema.
 * Throws typed ValidationError on invalid schema.
 */
export declare function validateEnv(customEnv?: Record<string, string | undefined>): Env;
//# sourceMappingURL=env.d.ts.map