const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ajoute l'extension "cjs" nécessaire pour Expo Router et certains modules
config.resolver.sourceExts.push('cjs');

module.exports = config;
