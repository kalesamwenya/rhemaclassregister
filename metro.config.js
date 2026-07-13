const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('mjs', 'cjs');

// Specifically map the problematic D3 paths
config.resolver.alias = {
  ...config.resolver.alias,
  'd3-shape': 'd3-shape',
};

module.exports = config;