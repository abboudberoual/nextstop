// Saves progress on the phone, so it survives closing the app and works offline.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'progress';

export async function loadProgress() {
  try {
    return JSON.parse(await AsyncStorage.getItem(KEY)) ?? {};
  } catch {
    return {}; // unreadable data: start fresh instead of crashing
  }
}

export const saveProgress = progress => AsyncStorage.setItem(KEY, JSON.stringify(progress));
