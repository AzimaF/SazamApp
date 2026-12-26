import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Simpan data ke AsyncStorage
 * @param {string} key
 * @param {any} value
 */
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (error) {
    console.error('Error saving data:', error);
  }
};

/**
 * Ambil data dari AsyncStorage
 * @param {string} key
 * @param {any} defaultValue
 * @returns {Promise<any>}
 */
export const loadData = async (key, defaultValue = null) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : defaultValue;
  } catch (error) {
    console.error('Error loading data:', error);
    return defaultValue;
  }
};

/**
 * Hapus data dari AsyncStorage
 * @param {string} key
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing data:', error);
  }
};

/**
 * Hapus semua data aplikasi
 */
export const clearAllData = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter((key) => key.startsWith('@sazam_'));
    await AsyncStorage.multiRemove(appKeys);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
