// Storage keys
const STORAGE_KEYS = {
    FAVORITES: 'cosmic-pokemon-favorites',
    TEAMS: 'cosmic-pokemon-teams',
    BATTLE_HISTORY: 'cosmic-pokemon-battle-history',
    SETTINGS: 'cosmic-pokemon-settings',
  };
  
  // Generic functions for working with localStorage
  export const getItem = (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error getting item from localStorage [${key}]:`, error);
      return defaultValue;
    }
  };
  
  export const setItem = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error setting item in localStorage [${key}]:`, error);
      return false;
    }
  };
  
  export const removeItem = (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing item from localStorage [${key}]:`, error);
      return false;
    }
  };
  
  // Specific functions for our application
  export const getFavorites = () => getItem(STORAGE_KEYS.FAVORITES, []);
  export const saveFavorites = (favorites) => setItem(STORAGE_KEYS.FAVORITES, favorites);
  export const clearFavorites = () => removeItem(STORAGE_KEYS.FAVORITES);
  
  export const getTeams = () => getItem(STORAGE_KEYS.TEAMS, []);
  export const saveTeams = (teams) => setItem(STORAGE_KEYS.TEAMS, teams);
  export const clearTeams = () => removeItem(STORAGE_KEYS.TEAMS);
  
  export const getBattleHistory = () => getItem(STORAGE_KEYS.BATTLE_HISTORY, []);
  export const saveBattleHistory = (history) => setItem(STORAGE_KEYS.BATTLE_HISTORY, history);
  export const clearBattleHistory = () => removeItem(STORAGE_KEYS.BATTLE_HISTORY);
  
  export const getSettings = () => getItem(STORAGE_KEYS.SETTINGS, {
    difficulty: 'normal',
    soundEnabled: true,
    animationsEnabled: true,
    theme: 'cosmic',
    language: 'en',
  });
  
  export const saveSettings = (settings) => setItem(STORAGE_KEYS.SETTINGS, {
    ...getSettings(),
    ...settings,
  });
  
  export const clearAllData = () => {
    clearFavorites();
    clearTeams();
    clearBattleHistory();
    removeItem(STORAGE_KEYS.SETTINGS);
  };
  
  // Check if local storage is available
  export const isStorageAvailable = () => {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  };