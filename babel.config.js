module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],
          extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
          alias: {
            '@assets': './src/assets',
            '@engine': './src/engine',
            '@components': './src/components',
            '@hooks': './src/hooks',
            '@providers': './src/providers',
            '@store': './src/store',
            '@theme': './src/theme',
            '@utils': './src/utils',
            '@constants': './src/constants',
            '@services': './src/services',
            '@worlds': './src/worlds',
            '@types': './src/types',
          },
        },
      ],
      'react-native-reanimated/plugin',
      'react-native-worklets-core/plugin',
    ],
  };
};
