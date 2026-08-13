const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Monorepo: watch all workspace sources (not only apps/mobile)
config.watchFolders = [monorepoRoot];

config.resolver.disableHierarchicalLookup = true;
config.resolver.unstable_enableSymlinks = true;
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// Workspace packages — Metro follows package exports to dist/
config.resolver.extraNodeModules = {
  '@cansy/domain': path.resolve(monorepoRoot, 'packages/domain'),
  '@cansy/shared-types': path.resolve(monorepoRoot, 'packages/shared-types'),
  '@cansy/validation': path.resolve(monorepoRoot, 'packages/validation'),
};

module.exports = config;
