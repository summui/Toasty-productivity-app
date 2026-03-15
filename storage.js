// ============================================
//   TOASTY 🍞🔥 — localStorage Utilities
// ============================================

function storageLoad(key, defaultValue) {
  try {
    const value = localStorage.getItem("toasty_" + key);
    return value !== null ? JSON.parse(value) : defaultValue;
  } catch (e) {
    console.warn("Toasty: failed to load", key, e);
    return defaultValue;
  }
}

function storageSave(key, value) {
  try {
    localStorage.setItem("toasty_" + key, JSON.stringify(value));
  } catch (e) {
    console.warn("Toasty: failed to save", key, e);
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem("toasty_" + key);
  } catch (e) {
    console.warn("Toasty: failed to remove", key, e);
  }
}

/** Returns today as a human-readable date string for daily key comparisons */
function todayStr() {
  return new Date().toDateString();
}
