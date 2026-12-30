const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// The study logic and the questions live outside this folder, shared with the other app.
const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '../src'), path.resolve(__dirname, '../public')];
module.exports = config;
