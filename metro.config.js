const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('opus')) {
  config.resolver.assetExts.push('opus');
}

module.exports = config;
