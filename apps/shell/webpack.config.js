const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;

const PORT = 3000;

// Where the browser downloads each remote's remoteEntry.js from.
// Dev: the remotes' own dev servers. Docker: relative paths proxied by the shell's nginx.
const CHARACTERS_REMOTE_URL = process.env.CHARACTERS_REMOTE_URL || 'http://localhost:3001';
const CHARACTER_DETAIL_REMOTE_URL =
  process.env.CHARACTER_DETAIL_REMOTE_URL || 'http://localhost:3002';

module.exports = (_env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: './src/index.ts',
    devtool: isProd ? 'source-map' : 'eval-cheap-module-source-map',
    output: {
      path: path.resolve(__dirname, 'dist'),
      publicPath: '/',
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
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'shell',
        remotes: {
          mfCharacters: `mfCharacters@${CHARACTERS_REMOTE_URL}/remoteEntry.js`,
          mfCharacterDetail: `mfCharacterDetail@${CHARACTER_DETAIL_REMOTE_URL}/remoteEntry.js`,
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
      new HtmlWebpackPlugin({ template: './public/index.html' }),
    ],
  };
};
