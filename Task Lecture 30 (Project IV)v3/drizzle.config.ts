import { defineConfig } from 'drizzle-kit';
import { envSchema } from './src/lib/env.ts';

process.loadEnvFile();

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: envSchema.DATABASE_URL,
  },
});