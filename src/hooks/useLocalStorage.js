/**
 * useLocalStorage Hook for Time Zoo
 *
 * React hook for persistent state that survives page refreshes.
 *
 * Features:
 * - Automatic JSON serialization/deserialization
 * - Cross-tab synchronization via storage events
 * - Lazy initialization to avoid SSR issues
 * - Error boundary friendly (never throws)
 * - Memoized setter to prevent unnecessary re-renders
 *
 * Usage:
 *   const [timers, setTimers] = useLocalStorage('timers', []);
 *   const [prefs, setPrefs, clearPrefs] = useLocalStorage('preferences', defaultPrefs);
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getItem,
  setItem,
  removeItem,
  isStorageAvailable,
  createVersionedData,
  unwrapVersionedData,
  STORAGE_KEYS
} from '../utils/storage';

/**
 * Custom hook for localStorage-backed state
 *
 * @param {string} key - Storage key (will be prefixed automatically)
 * @param {*} initialValue - Default value if nothing stored
 * @param {Object} options - Configuration options
 * @param {boolean} options.versioned - Wrap data with version info (default: true)
 * @param {boolean} options.syncTabs - Sync across browser tabs (default: true)
 * @param {function} options.validate - Optional validator function
 * @returns {[*, function, function]} - [value, setValue, removeValue]
 */
export function useLocalStorage(key, initialValue, options = {}) {
  const {
    versioned = true,
    syncTabs = true,
    validate = null
  } = options;

  // Track if this is the initial mount
  const isInitialMount = useRef(true);

  // Use lazy initialization to read from storage only once
  const [storedValue, setStoredValue] = useState(() => {
    // Handle SSR - return initial value if no window
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const rawValue = getItem(key);

      if (rawValue === null) {
        return initialValue;
      }

      // Unwrap if versioned
      const value = versioned
        ? unwrapVersionedData(rawValue, initialValue)
        : rawValue;

      // Validate if validator provided
      if (validate && !validate(value)) {
        console.warn(`[useLocalStorage] Validation failed for key "${key}", using initial value`);
        return initialValue;
      }

      return value;
    } catch (error) {
      console.error(`[useLocalStorage] Error reading key "${key}":`, error);
      return initialValue;
    }
  });

  /**
   * Setter function - can accept value or updater function
   * Memoized to maintain stable reference
   */
  const setValue = useCallback((valueOrUpdater) => {
    try {
      // Support functional updates like useState
      const newValue = valueOrUpdater instanceof Function
        ? valueOrUpdater(storedValue)
        : valueOrUpdater;

      // Validate before saving if validator provided
      if (validate && !validate(newValue)) {
        console.error(`[useLocalStorage] Validation failed, not saving to "${key}"`);
        return false;
      }

      // Update React state
      setStoredValue(newValue);

      // Persist to localStorage
      const dataToStore = versioned
        ? createVersionedData(newValue)
        : newValue;

      const success = setItem(key, dataToStore);

      if (!success) {
        console.error(`[useLocalStorage] Failed to persist "${key}" to storage`);
      }

      return success;
    } catch (error) {
      console.error(`[useLocalStorage] Error setting key "${key}":`, error);
      return false;
    }
  }, [key, storedValue, versioned, validate]);

  /**
   * Remove value from storage and reset to initial
   */
  const remove = useCallback(() => {
    try {
      setStoredValue(initialValue);
      return removeItem(key);
    } catch (error) {
      console.error(`[useLocalStorage] Error removing key "${key}":`, error);
      return false;
    }
  }, [key, initialValue]);

  /**
   * Listen for storage changes from other tabs/windows
   */
  useEffect(() => {
    if (!syncTabs || typeof window === 'undefined') {
      return;
    }

    const handleStorageChange = (event) => {
      // Check if this is our key (account for prefix)
      const prefixedKey = `timezoo_${key}`;
      if (event.key !== prefixedKey) {
        return;
      }

      // Handle deletion
      if (event.newValue === null) {
        setStoredValue(initialValue);
        return;
      }

      try {
        const parsed = JSON.parse(event.newValue);
        const newValue = versioned
          ? unwrapVersionedData(parsed, initialValue)
          : parsed;

        // Validate incoming data
        if (validate && !validate(newValue)) {
          console.warn(`[useLocalStorage] Cross-tab validation failed for "${key}"`);
          return;
        }

        setStoredValue(newValue);
      } catch (error) {
        console.error(`[useLocalStorage] Error parsing cross-tab update for "${key}":`, error);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue, versioned, syncTabs, validate]);

  /**
   * Persist initial value if storage is empty
   * Only runs on mount
   */
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;

      // If storage was empty, persist the initial value
      if (getItem(key) === null && initialValue !== null && initialValue !== undefined) {
        const dataToStore = versioned
          ? createVersionedData(initialValue)
          : initialValue;
        setItem(key, dataToStore);
      }
    }
  }, [key, initialValue, versioned]);

  return [storedValue, setValue, remove];
}

/**
 * Convenience hook for timer data
 * Pre-configured with timer-specific validation
 */
export function useTimerStorage(initialTimers = []) {
  const validateTimers = (timers) => {
    if (!Array.isArray(timers)) return false;
    return timers.every(timer =>
      timer &&
      typeof timer.id === 'string' &&
      typeof timer.creatureType === 'string' &&
      typeof timer.duration === 'number' &&
      timer.duration > 0
    );
  };

  return useLocalStorage(STORAGE_KEYS.TIMERS, initialTimers, {
    validate: validateTimers
  });
}

/**
 * Convenience hook for streak data
 * Tracks completion streaks per creature type
 */
export function useStreakStorage(initialStreaks = {}) {
  const validateStreaks = (streaks) => {
    if (!streaks || typeof streaks !== 'object') return false;
    return Object.values(streaks).every(streak =>
      typeof streak.count === 'number' &&
      streak.count >= 0
    );
  };

  return useLocalStorage(STORAGE_KEYS.STREAKS, initialStreaks, {
    validate: validateStreaks
  });
}

/**
 * Convenience hook for user preferences
 */
export function usePreferencesStorage(initialPrefs = {}) {
  const defaultPrefs = {
    soundEnabled: true,
    theme: 'dark',
    notifications: true,
    ...initialPrefs
  };

  return useLocalStorage(STORAGE_KEYS.PREFERENCES, defaultPrefs);
}

/**
 * Convenience hook for timer state (running/paused)
 * Separate from config to allow frequent updates without
 * overwriting timer configurations
 */
export function useTimerStateStorage(initialState = {}) {
  const validateState = (state) => {
    if (!state || typeof state !== 'object') return false;
    return Object.values(state).every(timerState =>
      typeof timerState.isRunning === 'boolean' &&
      typeof timerState.remainingMs === 'number'
    );
  };

  return useLocalStorage(STORAGE_KEYS.TIMER_STATE, initialState, {
    validate: validateState
  });
}

/**
 * Convenience hook for buddy pair configurations
 */
export function useBuddyPairsStorage(initialPairs = []) {
  const validatePairs = (pairs) => {
    if (!Array.isArray(pairs)) return false;
    return pairs.every(pair =>
      pair &&
      typeof pair.primaryTimerId === 'string' &&
      typeof pair.buddyTimerId === 'string'
    );
  };

  return useLocalStorage(STORAGE_KEYS.BUDDY_PAIRS, initialPairs, {
    validate: validatePairs
  });
}

// Export storage availability check for conditional rendering
export { isStorageAvailable, STORAGE_KEYS };
