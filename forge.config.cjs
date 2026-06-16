const path = require('path');

const lopstaIcon = path.join(__dirname, 'assets', 'lopsta.ico');
const squirrelSplashScreen = path.join(__dirname, 'assets', 'squirell__spalshscreen.gif');

module.exports = {
  packagerConfig: {
    name: 'lopsta-rouwkaart',
    executableName: 'lopsta-rouwkaart',
    icon: lopstaIcon,
    asar: true
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'lopsta-rouwkaart',
        setupExe: 'lopsta-rouwkaartSetup.exe',
        setupIcon: lopstaIcon,
        loadingGif: squirrelSplashScreen
      }
    }
  ]
};
