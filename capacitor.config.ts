import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.brainzap.casualpuzzle',
  appName: 'BrainZap Puzzle',
  webDir: 'dist',
  android: {
    backgroundColor: '#0B1021',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#0B1021',
    },
  },
};

export default config;
