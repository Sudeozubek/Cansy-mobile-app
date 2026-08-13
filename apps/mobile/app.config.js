const path = require('path');
const { config: loadEnv } = require('dotenv');

// Load monorepo root .env so EXPO_PUBLIC_* vars work when starting from apps/mobile
loadEnv({ path: path.resolve(__dirname, '../../.env') });

module.exports = require('./app.json');
