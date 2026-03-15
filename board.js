// ============================================
//   TOASTY 🍞🔥 — Board & Card Logic
// ============================================

/** Open the Add Card panel for a column */
function openAddCard(colId) {
  state.showAddCard = true;
  state.addCardCol  = colId;
  state.addTitle    = "";
  state.addDesc     = "";
  render();
}

/** Close the Add Card panel */
function closeAddCard(e) {
  state.showAddCard = false;
  render();
}

/** Add a new card to the top of the selected column */
function addCard() {
  if (!state.addTitle.trim()) return;

  const card = {
    id:       Date.now(),
    col:      state.addCardCol,
    title:    state.addTitle.trim(),
    desc:     state.addDesc.trim(),
  };

  state.cards = [card, ...state.cards];
  storageSave("cards", state.cards);
  state.showAddCard = false;
  state.addTitle    = "";
  state.addDesc     = "";
  playPop();
  render();
}

/** Delete a card by ID */
function deleteCard(id) {
  state.cards = state.cards.filter(c => c.id !== id);
  storageSave("cards", state.cards);
  state.longPressingCard = null;
  playDelete();
  render();
}

/**
 * Move a card left (-1) or right (+1) across columns.
 * Completing a task (moving to "done") triggers the celebration flow.
 */
function moveCard(id, dir) {
  const card = state.cards.find(c => c.id === id);
  if (!card) return;

  const idx  = COL_ORDER.indexOf(card.col);
  const nidx = idx + dir;
  if (nidx < 0 || nidx > 2) return;

  const prevCol = card.col;
  card.col = COL_ORDER[nidx];

  playMove();
  if (card.col === "done" && prevCol !== "done") {
    completeTask(id);
  }

  storageSave("cards", state.cards);
  render();
}

/**
 * Handle task completion: update points, streak, check level up.
 */
function completeTask(cardId) {
  checkDayReset();

  const isStreakDay = state.streak > 0;
  let pts = isStreakDay ? 20 : 10;

  state.todayCompletedCount++;
  if (state.todayCompletedCount === 3) pts += 15;

  // Update streak
  const today     = todayStr();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (state.lastTaskDate !== today) {
    if (state.lastTaskDate === yesterday.toDateString()) {
      state.streak++;
    } else if (state.lastTaskDate !== today) {
      state.streak = 1;
    }
    state.lastTaskDate = today;
    storageSave("lastTaskDate", today);
    storageSave("streak", state.streak);
  }

  // Update points
  const prevLvl = getLevel(state.points);
  state.points += pts;
  storageSave("points", state.points);
  storageSave("todayCompletedCount", state.todayCompletedCount);

  // Check level up
  const newLvl = getLevel(state.points);
  if (newLvl > prevLvl) {
    state.newLevel  = LEVELS[newLvl];
    state.prevLevel = newLvl;
    storageSave("prevLevel", newLvl);
    setTimeout(() => {
      state.showLevelUp = true;
      render();
    }, 800);
  }

  // Celebrations
  playComplete();
  spawnConfetti();
  spawnPts(pts);
  render();
}

/** Handle a card click — bounce animation */
function handleCardClick(id, e) {
  bounceCard(id);
}

// ---- Long Press Detection ----
let longPressTimer = null;

function startLongPress(id) {
  longPressTimer = setTimeout(() => {
    state.longPressingCard = id;
    render();
  }, 500);
}

function endLongPress() {
  clearTimeout(longPressTimer);
}

/** Start editing a card */
function startEditCard(id, e) {
  e.stopPropagation();
  const card = state.cards.find(c => c.id === id);
  if (!card) return;
  state.editingCardId = id;
  state.editingCardTitle = card.title;
  state.editingCardDesc = card.desc || "";
  render();
}

/** Cancel editing without saving */
function cancelEditCard() {
  state.editingCardId = null;
  state.editingCardTitle = "";
  state.editingCardDesc = "";
  render();
}

/** Save edited card */
function saveEditCard(id) {
  const card = state.cards.find(c => c.id === id);
  if (!card) return;
  if (!state.editingCardTitle.trim()) return;
  
  card.title = state.editingCardTitle.trim();
  card.desc = state.editingCardDesc.trim();
  storageSave("cards", state.cards);
  state.editingCardId = null;
  state.editingCardTitle = "";
  state.editingCardDesc = "";
  playPop();
  render();
}

/** Update editing card title */
function updateEditTitle(val) {
  state.editingCardTitle = val;
}

/** Update editing card description */
function updateEditDesc(val) {
  state.editingCardDesc = val;
}

/** Start delete confirmation for a card */
function startDeleteConfirm(id, e) {
  e.stopPropagation();
  state.deleteConfirmingCardId = id;
  render();
}

/** Cancel delete confirmation */
function cancelDeleteConfirm() {
  state.deleteConfirmingCardId = null;
  render();
}

/** Confirm and delete a card */
function confirmDelete(id) {
  deleteCard(id);
  state.deleteConfirmingCardId = null;
}

// ============================================
//   DAILY LIFE TRACKER
// ============================================

/** Check/uncheck a habit */
function toggleHabit(habitId) {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return;
  
  habit.completed = !habit.completed;
  state.habitTrackerDate = todayStr();
  storageSave("habits", state.habits);
  storageSave("habitTrackerDate", state.habitTrackerDate);
  
  if (habit.completed) {
    state.points += 5;
    storageSave("points", state.points);
    playPop();
  } else {
    playClick();
  }
  render();
}

/** Add a custom habit */
function addCustomHabit(name, emoji) {
  if (!name.trim()) return;
  const habit = {
    id: Date.now(),
    name: name.trim(),
    emoji: emoji || "⭐",
    completed: false
  };
  state.habits.push(habit);
  storageSave("habits", state.habits);
  render();
}

/** Delete a habit */
function deleteHabit(habitId) {
  state.habits = state.habits.filter(h => h.id !== habitId);
  storageSave("habits", state.habits);
  render();
}

// ============================================
//   COLLAB BOARD
// ============================================

/** Generate a room code */
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

/** Create a new collab room */
function createCollabRoom(roomName) {
  if (!roomName.trim()) return;
  const room = {
    code: generateRoomCode(),
    name: roomName.trim(),
    cards: [],
    createdBy: "You",
    members: ["You"],
    createdDate: new Date().toISOString()
  };
  state.collabRooms.push(room);
  state.currentRoomCode = room.code;
  storageSave("collabRooms", state.collabRooms);
  storageSave("currentRoomCode", room.code);
  state.newRoomName = "";
  playPop();
  render();
}

/** Join a collab room */
function joinCollabRoom(roomCode) {
  const room = state.collabRooms.find(r => r.code === roomCode.toUpperCase());
  if (!room) {
    alert("Room not found!");
    return;
  }
  if (!room.members.includes("You")) {
    room.members.push("You");
  }
  state.currentRoomCode = room.code;
  storageSave("collabRooms", state.collabRooms);
  storageSave("currentRoomCode", room.code);
  state.joinRoomCode = "";
  state.showJoinRoomInput = false;
  playPop();
  render();
}

/** Move a card in collab board */
function moveCollabCard(roomCode, cardId, dir) {
  const room = state.collabRooms.find(r => r.code === roomCode);
  if (!room) return;
  
  const card = room.cards.find(c => c.id === cardId);
  if (!card) return;
  
  const cols = ["todo", "doing", "done"];
  const idx = cols.indexOf(card.col);
  const nidx = idx + dir;
  if (nidx < 0 || nidx > 2) return;
  
  card.col = cols[nidx];
  if (card.col === "done") {
    card.completedBy = "You";
  }
  storageSave("collabRooms", state.collabRooms);
  playMove();
  render();
}

/** Add card to collab room */
function addCollabCard(roomCode, title, desc) {
  if (!title.trim()) return;
  const room = state.collabRooms.find(r => r.code === roomCode);
  if (!room) return;
  
  const card = {
    id: Date.now(),
    col: "todo",
    title: title.trim(),
    desc: desc.trim(),
    createdBy: "You"
  };
  room.cards.push(card);
  storageSave("collabRooms", state.collabRooms);
  playPop();
  render();
}

// ============================================
//   PLANT GARDEN
// ============================================

const PLANT_SHOP = [
  { id: 1, name: "Sprout", emoji: "🌱", cost: 10 },
  { id: 2, name: "Cherry Blossom", emoji: "🌸", cost: 30 },
  { id: 3, name: "Sunflower", emoji: "🌻", cost: 50 },
  { id: 4, name: "Rose", emoji: "🌹", cost: 75 },
  { id: 5, name: "Palm Tree", emoji: "🌴", cost: 100 },
  { id: 6, name: "Bamboo", emoji: "🎋", cost: 120 },
  { id: 7, name: "Lucky Clover", emoji: "🍀", cost: 150 },
  { id: 8, name: "Hibiscus", emoji: "🌺", cost: 200 },
];

/** Buy a plant */
function buyPlant(plantType) {
  const plantDef = PLANT_SHOP.find(p => p.id === plantType);
  if (!plantDef) return;
  if (state.points < plantDef.cost) {
    alert("Not enough points!");
    return;
  }
  
  const plant = {
    id: Date.now(),
    type: plantType,
    name: plantDef.name,
    emoji: plantDef.emoji,
    waterLevel: 2,
    lastWatered: todayStr(),
    daysSinceWatered: 0,
    purchaseDate: new Date().toISOString()
  };
  
  state.plants.push(plant);
  state.points -= plantDef.cost;
  storageSave("plants", state.plants);
  storageSave("points", state.points);
  playPop();
  render();
}

/** Water a plant */
function waterPlant(plantId) {
  const plant = state.plants.find(p => p.id === plantId);
  if (!plant) return;
  
  // Check if less than 12 hours have passed since last watering
  const now = Date.now();
  const hoursSinceWatered = (now - plant.lastWatered) / (1000 * 60 * 60);
  
  if (hoursSinceWatered < 12) {
    // Show toast for already watered within 12 hours
    const hoursRemaining = Math.ceil(12 - hoursSinceWatered);
    state.toastMessage = `💧 Come back in ${hoursRemaining}h to water again!`;
    state.showToast = true;
    render();
    
    // Auto-dismiss toast after 3 seconds
    setTimeout(() => {
      state.showToast = false;
      render();
    }, 3000);
    return;
  }
  
  plant.waterLevel = 2;
  plant.daysSinceWatered = 0;
  plant.lastWatered = now;  // Store current timestamp
  plant.lastHealthCheckDate = todayStr();  // Track when we last checked health
  storageSave("plants", state.plants);
  playPop();
  
  // Show toast notification
  state.toastMessage = "🌱 Thanks for saving your plant! 💧";
  state.showToast = true;
  render();
  
  // Auto-dismiss toast after 3 seconds
  setTimeout(() => {
    state.showToast = false;
    render();
  }, 3000);
}

/** Check plant health (run daily) */
function updatePlantHealth() {
  const today = todayStr();
  state.plants.forEach(plant => {
    // Initialize lastHealthCheckDate if not present (for old plants)
    if (!plant.lastHealthCheckDate) {
      plant.lastHealthCheckDate = today;
    }
    
    // Only increment health counter once per calendar day
    if (plant.lastHealthCheckDate !== today) {
      // A new day has passed
      const hoursSinceWatered = (Date.now() - plant.lastWatered) / (1000 * 60 * 60);
      if (hoursSinceWatered >= 24) {
        // Plant wasn't watered in the last 24 hours, so increment counter
        plant.daysSinceWatered++;
      }
      plant.lastHealthCheckDate = today;
    }
    
    // Remove plant if dead (daysSinceWatered > 3)
    if (plant.daysSinceWatered > 3) {
      state.plants = state.plants.filter(p => p.id !== plant.id);
    }
  });
  storageSave("plants", state.plants);
}

/** Get plant status */
function getPlantStatus(plant) {
  if (plant.daysSinceWatered === 0) return "healthy";
  if (plant.daysSinceWatered === 1) return "thirsty";
  if (plant.daysSinceWatered === 2) return "wilted";
  return "dead";
}
