const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs', 'cjs'];

// Firebase'in telefonda iki kez yüklenmesini önler
// ("Component auth has not been registered yet" hatası)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isFirebase = moduleName.startsWith('firebase/') || moduleName.startsWith('@firebase/');
  return context.resolveRequest(
    isFirebase ? { ...context, unstable_enablePackageExports: false } : context,
    moduleName,
    platform
  );
};

module.exports = config;
