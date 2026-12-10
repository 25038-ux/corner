import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { SecureStoragePlugin } from 'capacitor-secure-storage-plugin';

export const isNative = Capacitor.isNativePlatform();

// Supabase accepts async storage. On native this is Keychain/Keystore-backed;
// on web it falls back to the browser's localStorage.
export const authStorage = isNative ? {
  getItem: async (key: string): Promise<string | null> => {
    try { return (await SecureStoragePlugin.get({ key })).value; }
    catch { return null; }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await SecureStoragePlugin.set({ key, value });
  },
  removeItem: async (key: string): Promise<void> => {
    try { await SecureStoragePlugin.remove({ key }); }
    catch { /* The key is already absent. */ }
  },
} : undefined;

export function getAuthRedirectUrl(): string {
  return isNative
    ? 'com.hangout.app://auth/callback'
    : `${window.location.origin}/auth/callback`;
}

export async function openAuthUrl(url: string): Promise<void> {
  if (isNative) {
    await Browser.open({ url, presentationStyle: 'popover' });
  } else {
    window.location.assign(url);
  }
}

export async function closeAuthBrowser(): Promise<void> {
  if (isNative) await Browser.close();
}

export function onAuthDeepLink(handler: (url: string) => void): () => void {
  if (!isNative) return () => {};
  let disposed = false;
  let remove: (() => void) | undefined;
  void App.addListener('appUrlOpen', event => handler(event.url)).then(listener => {
    if (disposed) void listener.remove();
    else remove = () => void listener.remove();
  });
  return () => {
    disposed = true;
    remove?.();
  };
}
