const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix event-target-shim module resolution warning
// This warning is harmless but we configure Metro to handle it better
config.resolver = {
  ...config.resolver,
  unstable_conditionNames: ['react-native', 'browser', 'require'],
  // Enable node_modules resolution for better compatibility
  nodeModulesPaths: [
    ...(config.resolver.nodeModulesPaths || []),
  ],
};

// Watchman configuration to ignore temp directories
config.watchFolders = config.watchFolders || [];
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /node_modules\/\.react-native-webview-.*/,
];

config.transformer = {
  ...config.transformer,
  minifierPath: 'metro-minify-terser',
  // Suppress warnings during transformation
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

module.exports = config;
