import type { CapacitorConfig } from '@capacitor/cli';
import { colors } from './src/design/tokens.ts';

const config: CapacitorConfig = {
  appId: 'com.hangout.app',
  appName: 'Hangout',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 700,
      launchAutoHide: true,
      backgroundColor: colors.canvas,
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: colors.canvas,
    },
    Keyboard: {
      resize: 'body',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
