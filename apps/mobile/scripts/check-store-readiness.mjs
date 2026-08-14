#!/usr/bin/env node
/**
 * Pre-flight checks before EAS preview/production builds.
 * Run: npm run check:store -w @cansy/mobile
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];

function requireFile(relativePath, label) {
  const full = join(root, relativePath);
  if (!existsSync(full)) {
    errors.push(`Missing ${label}: ${relativePath}`);
    return false;
  }
  return true;
}

const requiredAssets = [
  ['assets/icon.png', 'app icon (1024)'],
  ['assets/adaptive-icon.png', 'Android adaptive icon'],
  ['assets/splash-icon.png', 'splash icon'],
  ['assets/notification-icon.png', 'notification icon'],
];

for (const [path, label] of requiredAssets) {
  requireFile(path, label);
}

const appJsonPath = join(root, 'app.json');
if (existsSync(appJsonPath)) {
  const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));
  const expo = appJson.expo ?? {};

  if (!expo.icon) errors.push('app.json: expo.icon is missing');
  if (!expo.ios?.bundleIdentifier) errors.push('app.json: ios.bundleIdentifier is missing');
  if (!expo.android?.package) errors.push('app.json: android.package is missing');
  if (expo.extra?.eas?.projectId) {
    // linked
  } else {
    warnings.push('Expo project not linked — run: npx eas-cli@latest init --id <projectId>');
  }
} else {
  errors.push('Missing app.json');
}

if (!existsSync(join(root, 'eas.json'))) {
  errors.push('Missing eas.json');
}

if (errors.length > 0) {
  console.error('\n❌ Store readiness check failed:\n');
  for (const message of errors) console.error(`  • ${message}`);
  if (warnings.length > 0) {
    console.error('\nWarnings:\n');
    for (const message of warnings) console.error(`  • ${message}`);
  }
  process.exit(1);
}

console.log('✅ Store assets and app.json look ready.\n');
if (warnings.length > 0) {
  console.log('Warnings:\n');
  for (const message of warnings) console.log(`  • ${message}`);
  console.log('');
}
console.log('Next steps:');
console.log('  1. npx eas-cli@latest login');
console.log('  2. npx eas-cli@latest init --id <projectId>  (already in app.json if linked)');
console.log('  3. Set EXPO_PUBLIC_API_URL for preview/production');
console.log('  4. npm run build:preview:ios -w @cansy/mobile');
