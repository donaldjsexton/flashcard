// webpack.config.js
const path = require('path');
const webpack = require('webpack');

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: { app: './src/index.jsx' },
    output: {
      // dev: /assets/app.js ; prod: /assets/app.<contenthash>.js
      filename: isProd ? '[name].[contenthash].js' : '[name].js',
      path: path.resolve(__dirname, 'public', 'assets'),
      publicPath: '/assets/',
      clean: true, // wipe old builds in /public/assets
    },
    mode: isProd ? 'production' : 'development',
    devtool: isProd ? 'source-map' : 'eval-cheap-module-source-map',
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          use: { loader: 'babel-loader' },
        },
        // Optional: built-in asset modules for images/fonts if you need them later
        // { test: /\.(png|jpg|gif|svg)$/, type: 'asset', parser: { dataUrlCondition: { maxSize: 10 * 1024 } } },
        // { test: /\.(woff2?|ttf|eot)$/, type: 'asset/resource' },
      ],
    },
    resolve: { extensions: ['.js', '.jsx'] },
    // Small ergonomics for watch mode when using PHP’s built-in server
    watchOptions: {
      ignored: /node_modules/,
      aggregateTimeout: 200,
    },
    stats: 'minimal',
    // Be explicit about NODE_ENV so dead-code elimination kicks in reliably
    plugins: [
      new webpack.DefinePlugin({
        'process.env.NODE_ENV': JSON.stringify(isProd ? 'production' : 'development'),
      }),
    ],
    // Keep it to a single bundle (no code splitting) to simplify PHP includes
    optimization: {
      splitChunks: false,
      runtimeChunk: false,
    },
  };
};
