// storage — typed localStorage wrapper.
// Lives in lib/ because it touches a browser API (localStorage).
// Callers in app/ and modules/ import this; never access localStorage directly.

export const storage = {
  get: <T>(key: string): T | null => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Silently swallow — storage may be unavailable (private mode, quota exceeded).
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Silently swallow.
    }
  },
};
