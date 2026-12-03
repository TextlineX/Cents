import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { STORAGE_KEY } from "../constants/currencies";
import type { ConverterPreferences } from "../types";

export async function readNativePreferences(): Promise<Partial<ConverterPreferences> | null> {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    return value ? (JSON.parse(value) as Partial<ConverterPreferences>) : null;
  } catch {
    return null;
  }
}

// Serialize writes so an older asynchronous operation cannot overwrite a newer state.
let writeQueue = Promise.resolve();
export function writeNativePreferences(preferences: ConverterPreferences) {
  if (!Capacitor.isNativePlatform()) return Promise.resolve();
  const value = JSON.stringify(preferences);
  writeQueue = writeQueue
    .catch(() => undefined)
    .then(async () => {
      await Preferences.set({ key: STORAGE_KEY, value });
    })
    .catch(() => undefined);
  return writeQueue;
}
