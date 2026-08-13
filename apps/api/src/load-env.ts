import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const monorepoRoot = path.resolve(apiRoot, '../..');

// Monorepo root .env (primary), then apps/api/.env overrides.
loadEnv({ path: path.join(monorepoRoot, '.env') });
loadEnv({ path: path.join(apiRoot, '.env'), override: true });
