import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lingua.app',
  appName: 'Lingua',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;