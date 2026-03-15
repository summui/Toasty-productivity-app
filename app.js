// ============================================
//   TOASTY 🍞🔥 — App Entry Point
// ============================================

// Toggle Sound
function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  storageSave("soundEnabled", state.soundEnabled);
  playClick();
  render();
}

// Bootstrap the app when the DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  checkDayReset();
  initQuote();
  
  render();
});
