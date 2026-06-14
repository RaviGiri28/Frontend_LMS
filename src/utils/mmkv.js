import { createMMKV } from "react-native-mmkv";

export const storage = createMMKV();

/**
 * Universal MMKV Storage Wrapper
 * Works just like AsyncStorage but MUCH faster.
 */
export const MMKVStorage = {
  setItem: async (key, value) => {
    try {
      if (value === undefined) return;

      // If value is object, stringify
      const data =
        typeof value === "string" ? value : JSON.stringify(value);

      storage.set(key, data);
    } catch (e) {
      console.error("MMKV setItem error:", e);
    }
  },

  getItem: async (key) => {
    try {
      const value = storage.getString(key);
      return value ?? null; // ALWAYS return string
      } catch (e) {
      console.error("MMKV getItem error:", e);
      return null;
    }
  },

  removeItem: async (key) => {
    try {
      storage.remove(key);
    } catch (e) {
      console.error("MMKV removeItem error:", e);
    }
  },

  clear: async () => {
    try {
      storage.clearAll();
    } catch (e) {
      console.error("MMKV clear error:", e);
    }
  },
};
