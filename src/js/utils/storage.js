export const storage = {
  getJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('storage.getJSON failed for key:', key, e);
      return fallback;
    }
  },

  setJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('storage.setJSON failed for key:', key, e);
    }
  },
};
