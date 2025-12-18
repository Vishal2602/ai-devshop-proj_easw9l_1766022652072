/**
 * localStorage Utilities for Time Zoo
 *
 * Defensive storage layer with:
 * - JSON serialization/deserialization with error handling
 * - Storage quota detection
 * - Data integrity validation
 * - Versioned storage for future migrations
 *
 * IMPORTANT: localStorage is synchronous and blocking.
 * For large datasets, consider IndexedDB in future iterations.
 */

// Storage key prefix to namespace our app data
const STORAGE_PREFIX = 'timezoo_';

// Current storage schema version - increment when data structure changes
const STORAGE_VERSION = 1;

/**
 * Check if localStorage is available and functional
 * Some browsers disable it in private mode or when quota is exceeded
 * @returns {boolean}
 */
export function isStorageAvailable() {
  try {
    const testKey = `${STORAGE_PREFIX}__test__`;
    window.localStorage.setItem(testKey, 'test');
    window.localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    // QuotaExceededError, SecurityError, or other storage issues
    console.warn('[Storage] localStorage is not available:', e.message);
    return false;
  }
}

/**
 * Get the prefixed key for storage operations
 * @param {string} key - The unprefixed key
 * @returns {string} - The prefixed key
 */
function getPrefixedKey(key) {
  if (!key || typeof key !== 'string') {
    throw new Error('[Storage] Invalid key: must be a non-empty string');
  }
  return `${STORAGE_PREFIX}${key}`;
}

/**
 * Safely parse JSON with error handling
 * @param {string} jsonString - The JSON string to parse
 * @param {*} fallback - Value to return if parsing fails
 * @returns {*} - Parsed value or fallback
 */
function safeJSONParse(jsonString, fallback = null) {
  if (jsonString === null || jsonString === undefined) {
    return fallback;
  }

  try {
    return JSON.parse(jsonString);
  } catch (e) {
    console.error('[Storage] JSON parse error:', e.message);
    return fallback;
  }
}

/**
 * Safely stringify value to JSON
 * Handles circular references and BigInt
 * @param {*} value - The value to stringify
 * @returns {string|null} - JSON string or null if failed
 */
function safeJSONStringify(value) {
  try {
    return JSON.stringify(value);
  } catch (e) {
    console.error('[Storage] JSON stringify error:', e.message);
    return null;
  }
}

/**
 * Get an item from localStorage
 * @param {string} key - The storage key (without prefix)
 * @param {*} defaultValue - Default value if key doesn't exist or is invalid
 * @returns {*} - The stored value or defaultValue
 */
export function getItem(key, defaultValue = null) {
  if (!isStorageAvailable()) {
    console.warn('[Storage] Storage unavailable, returning default');
    return defaultValue;
  }

  try {
    const prefixedKey = getPrefixedKey(key);
    const rawValue = window.localStorage.getItem(prefixedKey);

    if (rawValue === null) {
      return defaultValue;
    }

    const parsed = safeJSONParse(rawValue, defaultValue);
    return parsed;
  } catch (e) {
    console.error('[Storage] getItem error:', e.message);
    return defaultValue;
  }
}

/**
 * Set an item in localStorage
 * @param {string} key - The storage key (without prefix)
 * @param {*} value - The value to store (will be JSON serialized)
 * @returns {boolean} - True if successful, false otherwise
 */
export function setItem(key, value) {
  if (!isStorageAvailable()) {
    console.warn('[Storage] Storage unavailable, cannot save');
    return false;
  }

  try {
    const prefixedKey = getPrefixedKey(key);
    const serialized = safeJSONStringify(value);

    if (serialized === null) {
      console.error('[Storage] Failed to serialize value for key:', key);
      return false;
    }

    window.localStorage.setItem(prefixedKey, serialized);
    return true;
  } catch (e) {
    // Handle QuotaExceededError
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      console.error('[Storage] Quota exceeded! Consider clearing old data.');
    } else {
      console.error('[Storage] setItem error:', e.message);
    }
    return false;
  }
}

/**
 * Remove an item from localStorage
 * @param {string} key - The storage key (without prefix)
 * @returns {boolean} - True if successful
 */
export function removeItem(key) {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    const prefixedKey = getPrefixedKey(key);
    window.localStorage.removeItem(prefixedKey);
    return true;
  } catch (e) {
    console.error('[Storage] removeItem error:', e.message);
    return false;
  }
}

/**
 * Clear all Time Zoo data from localStorage
 * Does NOT clear other apps' data
 * @returns {boolean} - True if successful
 */
export function clearAll() {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    const keysToRemove = [];

    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => window.localStorage.removeItem(key));
    console.info(`[Storage] Cleared ${keysToRemove.length} Time Zoo items`);
    return true;
  } catch (e) {
    console.error('[Storage] clearAll error:', e.message);
    return false;
  }
}

/**
 * Get all Time Zoo keys from localStorage
 * @returns {string[]} - Array of keys (without prefix)
 */
export function getAllKeys() {
  if (!isStorageAvailable()) {
    return [];
  }

  try {
    const keys = [];

    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keys.push(key.replace(STORAGE_PREFIX, ''));
      }
    }

    return keys;
  } catch (e) {
    console.error('[Storage] getAllKeys error:', e.message);
    return [];
  }
}

/**
 * Get storage usage info for Time Zoo data
 * @returns {{ used: number, keys: number }} - Bytes used and key count
 */
export function getStorageInfo() {
  if (!isStorageAvailable()) {
    return { used: 0, keys: 0 };
  }

  try {
    let totalBytes = 0;
    let keyCount = 0;

    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const value = window.localStorage.getItem(key);
        // UTF-16 uses 2 bytes per character
        totalBytes += (key.length + (value?.length || 0)) * 2;
        keyCount++;
      }
    }

    return { used: totalBytes, keys: keyCount };
  } catch (e) {
    console.error('[Storage] getStorageInfo error:', e.message);
    return { used: 0, keys: 0 };
  }
}

/**
 * Wrap data with version info for future migrations
 * @param {*} data - The data to wrap
 * @returns {Object} - Versioned wrapper
 */
export function createVersionedData(data) {
  return {
    _version: STORAGE_VERSION,
    _timestamp: Date.now(),
    data
  };
}

/**
 * Unwrap versioned data, handling migrations if needed
 * @param {Object} wrapped - The wrapped data
 * @param {*} defaultValue - Default if unwrapping fails
 * @returns {*} - The unwrapped data
 */
export function unwrapVersionedData(wrapped, defaultValue = null) {
  if (!wrapped || typeof wrapped !== 'object') {
    return defaultValue;
  }

  // Handle unversioned legacy data
  if (wrapped._version === undefined) {
    console.warn('[Storage] Found unversioned data, using as-is');
    return wrapped;
  }

  // Future: Add migration logic here when STORAGE_VERSION changes
  // if (wrapped._version < STORAGE_VERSION) {
  //   return migrateData(wrapped);
  // }

  return wrapped.data ?? defaultValue;
}

/**
 * Storage keys used by Time Zoo
 * Centralized to prevent typos and enable easy refactoring
 */
export const STORAGE_KEYS = {
  TIMERS: 'timers',              // Active timer configurations
  TIMER_STATE: 'timer_state',    // Running/paused state for each timer
  STREAKS: 'streaks',            // Streak data per creature type
  PREFERENCES: 'preferences',    // User preferences (sound, theme, etc.)
  BUDDY_PAIRS: 'buddy_pairs',    // Timer buddy configurations
  STATS: 'stats',                // Historical usage stats
};

// Export version for debugging
export const VERSION = STORAGE_VERSION;
