const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;

const PORT = 3002;

module.exports = (_env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: './src/index.ts',
    devtool: isProd ? 'source-map' : 'eval-cheap-module-source-map',
    output: {
      path: path.resolve(__dirname, 'dist'),
      // 'auto' lets chunks load from wherever remoteEntry.js was served
      // (localhost:3002 in dev, /mf/character-detail/ behind the shell's proxy).
      publicPath: 'auto',
      filename: isProd ? '[name].[contenthash].js' : '[name].js',
      clean: true,
    },
    resolve: { extensions: ['.tsx', '.ts', '.js'] },
    module: {
      rules: [
        {
          test: /\.[jt]sx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'swc-loader',
            options: {
              jsc: {
                parser: { syntax: 'typescript', tsx: true },
                transform: { react: { runtime: 'automatic', development: !isProd } },
                target: 'es2022',
              },
            },
          },
        },
        { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      ],
    },
    devServer: {
      port: PORT,
      historyApiFallback: true,
      // The shell (another origin in dev) downloads remoteEntry.js and chunks from here.
      headers: { 'Access-Control-Allow-Origin': '*' },
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'mfCharacterDetail',
        filename: 'remoteEntry.js',
        exposes: {
          './CharacterDetailApp': './src/CharacterDetailApp.tsx',
        },
        shared: {
          react: { singleton: true, requiredVersion: deps.react },
          'react-dom': { singleton: true, requiredVersion: deps['react-dom'] },
          antd: { singleton: true, requiredVersion: deps.antd },
          // @ant-design/icons NO se comparte a proposito: declarar un barrel
          // como shared obliga a webpack a empaquetar el paquete entero (~1600
          // iconos) porque el tree-shaking no puede actuar sobre la entrada
          // compartida. Cada app se lleva solo los iconos que usa, y al ser SVG
          // sin estado no hay riesgo de singleton como con React o antd.
          '@tanstack/react-query': { singleton: true, requiredVersion: deps['@tanstack/react-query'] },
        },
      }),
      new HtmlWebpackPlugin({ template: './public/index.html', title: 'MF Character Detail (standalone)' }),
    ],
  };
};
