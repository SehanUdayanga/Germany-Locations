const KEYS = {
  LOCATIONS: 'germanyLocations',
  FAVORITES: 'germanyFavorites',
  USAGE: 'germanyUsageHistory',
  SETTINGS: 'germanySettings',
};

export const getLocalStorage = (key, defaultValue) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
};

export const setLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing localStorage key "${key}":`, error);
  }
};

export const storage = {
  getUserLocations: () => getLocalStorage(KEYS.LOCATIONS, []),
  setUserLocations: (locations) => setLocalStorage(KEYS.LOCATIONS, locations),

  getFavorites: () => getLocalStorage(KEYS.FAVORITES, []),
  setFavorites: (favorites) => setLocalStorage(KEYS.FAVORITES, favorites),

  getUsageHistory: () => getLocalStorage(KEYS.USAGE, {}),
  setUsageHistory: (history) => setLocalStorage(KEYS.USAGE, history),

  getSettings: () => getLocalStorage(KEYS.SETTINGS, {}),
  setSettings: (settings) => setLocalStorage(KEYS.SETTINGS, settings),

  clearAll: () => {
    localStorage.removeItem(KEYS.LOCATIONS);
    localStorage.removeItem(KEYS.FAVORITES);
    localStorage.removeItem(KEYS.USAGE);
    localStorage.removeItem(KEYS.SETTINGS);
  }
};
