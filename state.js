// ============================================
//   TOASTY 🍞🔥 — App State
// ============================================

const state = {
  // Navigation
  screen: "board",               // "board" | "vibes" | "tracker" | "collab" | "garden"
  soundEnabled: storageLoad("soundEnabled", true),

  // Quote of the Day
  quote: null,
  showQuoteScreen: false,
  quoteShownThisSession: false,

  // Kanban
  cards: storageLoad("cards", []),

  // Gamification
  points:             storageLoad("points",             0),
  streak:             storageLoad("streak",             0),
  lastTaskDate:       storageLoad("lastTaskDate",       null),
  prevLevel:          storageLoad("prevLevel",          0),
  todayCompletedCount:storageLoad("todayCompletedCount", 0),
  todayDate:          storageLoad("todayDate",          null),

  // Saved quotes
  savedQuotes: storageLoad("savedQuotes", []),
  seenQuotes:  storageLoad("seenQuotes",  []),

  // Daily Tracker
  habits: storageLoad("habits", [
    { id: 1, name: "Water", emoji: "💧", completed: false },
    { id: 2, name: "Exercise", emoji: "💪", completed: false },
    { id: 3, name: "Sleep", emoji: "😴", completed: false },
    { id: 4, name: "Reading", emoji: "📚", completed: false },
  ]),
  habitTrackerDate: storageLoad("habitTrackerDate", null),

  // Collab Board
  collabRooms: storageLoad("collabRooms", []),
  currentRoomCode: storageLoad("currentRoomCode", null),
  newRoomName: "",
  joinRoomCode: "",
  showCreateRoomInput: false,
  showJoinRoomInput: false,

  // Plant Garden
  plants: storageLoad("plants", []),
  plantShopOpen: false,

  // Quotes UI
  vibesTab:        "all",    // "all" | "saved"
  vibesCatFilter:  "all",    // category filter on the All tab

  // UI ephemeral state (not persisted)
  showAddCard:     false,
  addCardCol:      null,
  addTitle:        "",
  addDesc:         "",
  showLevelUp:     false,
  newLevel:        null,
  longPressingCard: null,        // card id currently long-pressed
  editingCardId:   null,         // card id currently being edited
  editingCardTitle: "",          // title being edited
  editingCardDesc: "",           // description being edited
  deleteConfirmingCardId: null,  // card id awaiting delete confirmation
  showToast: false,              // toast notification visibility
  toastMessage: "",             // toast notification message
};

/** Get the level index for a given points value */
function getLevel(pts) {
  return LEVELS.findIndex(l => pts >= l.min && pts <= l.max);
}

/** Check and reset daily counters if a new day has started */
function checkDayReset() {
  const today = todayStr();
  if (state.todayDate !== today) {
    state.todayCompletedCount = 0;
    state.todayDate = today;
    storageSave("todayCompletedCount", 0);
    storageSave("todayDate", today);
  }
  // Reset daily habits
  if (state.habitTrackerDate !== today) {
    state.habits.forEach(h => h.completed = false);
    state.habitTrackerDate = today;
    storageSave("habits", state.habits);
    storageSave("habitTrackerDate", today);
  }
}
