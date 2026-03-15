// ============================================
//   TOASTY 🍞🔥 — Render Engine
// ============================================

/** Escape HTML special characters */
function escHtml(s) {
  if (!s) return "";
  return s
    .replace(/&/g,  "&amp;")
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/"/g,  "&quot;");
}

/** Safely serialize an object for use in inline onclick attributes */
function safeJson(obj) {
  return JSON.stringify(obj).replace(/'/g, "&#39;").replace(/"/g, "&quot;");
}

// ---- Sub-renderers ----

function renderNav() {
  return `<div class="sidebar">
    <div class="sidebar-logo">🍞</div>
    
    <div class="sidebar-item ${state.showQuoteScreen ? 'active' : ''}" onclick="playClick();state.showQuoteScreen ? (state.showQuoteScreen=false) : showTodayQuote();render()" title="Today's Quote">
      <span class="sidebar-icon">☀️</span>
      <span class="sidebar-label">Quote</span>
    </div>
    
    <div class="sidebar-item ${state.screen === "board" ? 'active' : ''}" onclick="playClick();state.screen='board';render()" title="Board">
      <span class="sidebar-icon">📋</span>
      <span class="sidebar-label">Board</span>
    </div>
    
    <div class="sidebar-item ${state.screen === "tracker" ? 'active' : ''}" onclick="playClick();checkDayReset();state.screen='tracker';render()" title="Daily Tracker">
      <span class="sidebar-icon">📅</span>
      <span class="sidebar-label">Tracker</span>
    </div>
    
    <div class="sidebar-item ${state.screen === "vibes" ? 'active' : ''}" onclick="playClick();state.screen='vibes';render()" title="My Vibes">
      <span class="sidebar-icon">💛</span>
      <span class="sidebar-label">Vibes</span>
    </div>
    
    <div class="sidebar-item ${state.screen === "collab" ? 'active' : ''}" onclick="playClick();state.screen='collab';render()" title="Friends Board">
      <span class="sidebar-icon">👥</span>
      <span class="sidebar-label">Friends</span>
    </div>
    
    <div class="sidebar-item ${state.screen === "garden" ? 'active' : ''}" onclick="playClick();updatePlantHealth();state.screen='garden';render()" title="Plant Garden">
      <span class="sidebar-icon">🪴</span>
      <span class="sidebar-label">Garden</span>
    </div>
    
    <div class="sidebar-item sidebar-bottom" onclick="playClick();toggleSound()" title="Sound ${state.soundEnabled ? 'On' : 'Off'}">
      <span class="sidebar-icon">${state.soundEnabled ? '🔊' : '🔇'}</span>
      <span class="sidebar-label">Sound</span>
    </div>
  </div>`;
}

function renderStatsBar() {
  const lvl        = LEVELS[getLevel(state.points)];
  const streakGlow = state.streak >= 3 ? "flame-glow" : "";
  return `<div class="stats-bar">
    <div class="stat-pill stat-streak"><span class="${streakGlow}">🔥</span> ${state.streak} day streak</div>
    <div class="stat-pill stat-pts">⭐ ${state.points} pts</div>
    <div class="stat-pill stat-level">${lvl.icon} ${lvl.name}</div>
  </div>`;
}

function renderToast() {
  return `<div class="toast">${escHtml(state.toastMessage)}</div>`;
}

function renderQuoteScreen() {
  const q       = state.quote;
  if (!q) return "";
  const saved   = isSaved(q.id);
  return `<div class="quote-screen">
    <div class="quote-bg"></div>
    <div class="quote-content">
      <span class="quote-badge ${CAT_CLASSES[q.cat]}">${CAT_LABELS[q.cat]}</span>
      <div class="quote-text">"${escHtml(q.text)}"</div>
      <div class="quote-author">— ${escHtml(q.author)}</div>
      <div class="quote-actions">
        <button class="quote-action-btn" onclick="playClick();toggleSave(${q.id})" title="${saved ? "Remove from Vibes" : "Save to My Vibes"}">
          ${saved ? "❤️" : "🤍"}
        </button>
        <button class="quote-action-btn" onclick="playClick();shareQuote(${q.id}, false)" title="Share">↗️</button>
        <button class="quote-action-btn" onclick="playClick();shareQuote(${q.id}, true)"  title="Send Vibe">📌</button>
      </div>
      <button class="btn-letsgo" onclick="playClick();dismissQuote()">Let's go 🔥</button>
    </div>
  </div>`;
}

function renderBoard() {
  let html = "";

  html += `<div class="board" id="board-bg">`;

  COL_ORDER.forEach(colId => {
    const col   = COLS[colId];
    const cards = state.cards.filter(c => c.col === colId);

    html += `<div class="col ${col.cls}">
      <div class="col-header">
        ${col.name}
        <span class="col-badge">${cards.length}</span>
      </div>
      <div class="col-cards">`;

    if (cards.length === 0) {
      const emptyMessages = {
        todo:  "Your board is empty — time to get Toasty! 🍞🔥",
        doing: "Pick up some tasks 💪",
        done:  "Nothing done yet — let's change that! 🔥",
      };
      html += `<div style="text-align:center;padding:20px 8px;color:var(--text-light);font-size:12px;font-weight:700">
        ${emptyMessages[colId]}
      </div>`;
    }

    cards.forEach(card => {
      const isLongPress  = state.longPressingCard === card.id;
      const isEditing   = state.editingCardId === card.id;
      const isDeleteConfirming = state.deleteConfirmingCardId === card.id;

      html += `<div class="card ${col.cardCls}"
        id="card-${card.id}"
        onclick="handleCardClick(${card.id}, event)"
        onmousedown="startLongPress(${card.id})"
        onmouseup="endLongPress()"
        onmouseleave="endLongPress()"
        ontouchstart="startLongPress(${card.id})"
        ontouchend="endLongPress()">
        <div class="card-stripe"></div>
        ${isLongPress ? `<div class="card-del" onclick="event.stopPropagation();deleteCard(${card.id})">✕</div>` : ""}
        
        ${isDeleteConfirming ? `
          <div class="card-delete-confirm">
            <div class="card-delete-prompt">Delete this task?</div>
            <div class="card-delete-buttons">
              <button class="card-delete-confirm-yes" onclick="event.stopPropagation();playClick();confirmDelete(${card.id})">Yes</button>
              <button class="card-delete-confirm-no" onclick="event.stopPropagation();playClick();cancelDeleteConfirm()">No</button>
            </div>
          </div>
        ` : isEditing ? `
          <div class="card-edit-mode">
            <input type="text" class="card-edit-input" value="${escHtml(state.editingCardTitle)}" 
              onchange="updateEditTitle(this.value)" oninput="updateEditTitle(this.value)" 
              onclick="event.stopPropagation()" />
            <textarea class="card-edit-textarea" placeholder="Add description..." 
              onchange="updateEditDesc(this.value)" oninput="updateEditDesc(this.value)" 
              onclick="event.stopPropagation()">${escHtml(state.editingCardDesc)}</textarea>
            <div class="card-edit-btns">
              <button class="card-edit-btn card-save-btn" onclick="event.stopPropagation();playClick();saveEditCard(${card.id})">✅ Save</button>
              <button class="card-edit-btn card-cancel-btn" onclick="event.stopPropagation();playClick();cancelEditCard()">✖️ Cancel</button>
            </div>
          </div>
        ` : `
          <div class="card-content">
            <div class="card-title-row">
              <div class="card-title">${escHtml(card.title)}</div>
              <div class="card-actions">
                <button class="card-edit-btn-icon" onclick="event.stopPropagation();startEditCard(${card.id}, event)" title="Edit card">✏️</button>
                <button class="card-delete-btn-icon" onclick="event.stopPropagation();startDeleteConfirm(${card.id}, event)" title="Delete card">🗑️</button>
              </div>
            </div>
            ${card.desc ? `<div class="card-desc">${escHtml(card.desc)}</div>` : ""}
          </div>
        `}


        ${!isEditing ? `
          <div class="card-bottom-row">
            <div class="card-move-btns">
              ${colId !== "todo" ? `<button class="card-move-btn btn-prev" onclick="playClick();event.stopPropagation();moveCard(${card.id},-1)">← Back</button>` : ""}
              ${colId !== "done" ? `<button class="card-move-btn btn-next" onclick="playClick();event.stopPropagation();moveCard(${card.id}, 1)">${colId === "doing" ? "Done ✓" : "Start →"}</button>` : ""}
            </div>
          </div>
        ` : ""}
      </div>`;
    });

    html += `</div>
      <button class="add-card-btn" onclick="playClick();openAddCard('${colId}')">+ Add card</button>
    </div>`;
  });

  html += `</div>`;
  return html;
}

function renderVibes() {
  const activeTab = state.vibesTab || "all";

  // Tab bar
  let html = `<div class="screen">
    <div style="font-size:20px;font-weight:900;color:var(--text-dark);margin-bottom:12px">My Vibes 💛</div>

    <div style="display:flex;gap:8px;margin-bottom:16px">
      <button onclick="playClick();state.vibesTab='all';render()"
        style="flex:1;padding:9px;border-radius:20px;border:2px solid ${activeTab==='all'?'var(--orange)':'#FFE4C4'};
        background:${activeTab==='all'?'linear-gradient(135deg,var(--orange),var(--amber))':'transparent'};
        color:${activeTab==='all'?'#fff':'var(--text-mid)'};font-weight:800;font-size:13px;cursor:pointer;font-family:var(--font)">
        ✨ All Quotes
      </button>
      <button onclick="playClick();state.vibesTab='saved';render()"
        style="flex:1;padding:9px;border-radius:20px;border:2px solid ${activeTab==='saved'?'var(--orange)':'#FFE4C4'};
        background:${activeTab==='saved'?'linear-gradient(135deg,var(--orange),var(--amber))':'transparent'};
        color:${activeTab==='saved'?'#fff':'var(--text-mid)'};font-weight:800;font-size:13px;cursor:pointer;font-family:var(--font)">
        ❤️ Saved (${state.savedQuotes.length})
      </button>
    </div>`;

  if (activeTab === "all") {
    // Show all quotes grouped by category with filter chips
    const activeCat = state.vibesCatFilter || "all";
    html += `<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;margin-bottom:4px">
      ${["all","productivity","hustle","selflove","mindfulness"].map(cat => {
        const label = cat === "all" ? "All" : CAT_LABELS[cat].split(" & ")[0];
        const sel   = activeCat === cat;
        return `<button onclick=\"playClick();state.vibesCatFilter='${cat}';render()\"
          style="padding:5px 14px;border-radius:20px;white-space:nowrap;border:2px solid ${sel?'var(--orange)':'#FFE4C4'};
          background:${sel?'var(--orange)':'transparent'};color:${sel?'#fff':'var(--text-mid)'};
          font-size:12px;font-weight:800;cursor:pointer;font-family:var(--font);flex-shrink:0">${label}</button>`;
      }).join("")}
    </div>`;

    const filtered = activeCat === "all" ? QUOTES : QUOTES.filter(q => q.cat === activeCat);
    filtered.forEach(q => {
      const saved = isSaved(q.id);
      html += renderQuoteCard(q, saved);
    });

  } else {
    // Saved quotes only
    if (state.savedQuotes.length === 0) {
      html += `<div class="empty-state">
        <div class="empty-emoji">💛</div>
        <div class="empty-text">No saved quotes yet</div>
        <div class="empty-sub">Tap ❤️ on any quote to save it here!</div>
      </div>`;
    } else {
      state.savedQuotes.forEach(q => {
        html += renderQuoteCard(q, true);
      });
    }
  }

  html += `</div>`;
  return html;
}

function renderQuoteCard(q, saved) {
  return `<div class="vibe-card">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:6px">
      <span class="quote-badge ${CAT_CLASSES[q.cat]}" style="font-size:10px;padding:3px 10px;flex-shrink:0">${CAT_LABELS[q.cat]}</span>
      <button onclick="toggleSave(${q.id})"
        style="background:none;border:none;font-size:20px;cursor:pointer;padding:0;flex-shrink:0;line-height:1"
        title="${saved ? "Remove from saved" : "Save this quote"}">
        ${saved ? "❤️" : "🤍"}
      </button>
    </div>
    <div class="vibe-quote">"${escHtml(q.text)}"</div>
    <div class="vibe-author">— ${escHtml(q.author)}</div>
    <div class="vibe-actions">
      <button class="vibe-btn" onclick="playClick();shareQuote(${q.id}, false)">↗ Share</button>
      <button class="vibe-btn" onclick="playClick();shareQuote(${q.id}, true)">📌 Send Vibe</button>
      <button class="vibe-btn" onclick="playClick();showTodayQuote()" title="View today's quote">🌅 Today's</button>
    </div>
  </div>`;
}

function renderAddCardPanel() {
  const col = COLS[state.addCardCol];
  return `<div class="overlay" onclick="closeAddCard(event)">
    <div class="panel" onclick="event.stopPropagation()">
      <div class="panel-title">Add card to ${col.name}</div>
      <input class="panel-input" id="card-title-input"
        placeholder="Task title..."
        value="${escHtml(state.addTitle)}"
        oninput="state.addTitle=this.value"
        maxlength="80">
      <input class="panel-input" id="card-desc-input"
        placeholder="Description (optional)"
        value="${escHtml(state.addDesc)}"
        oninput="state.addDesc=this.value"
        maxlength="140">
      <button class="btn-primary" onclick="playClick();addCard()">Add 🔥</button>
    </div>
  </div>`;
}

function renderLevelUpModal() {
  return `<div class="overlay center" onclick="state.showLevelUp=false;render()">
    <div class="panel-center" style="text-align:center" onclick="event.stopPropagation()">
      <div style="font-size:15px;font-weight:800;color:var(--text-mid);margin-bottom:8px">
        You're leveling up in Toasty! 🍞🔥
      </div>
      <div class="levelup-icon">${state.newLevel.icon}</div>
      <div style="font-size:24px;font-weight:900;color:var(--text-dark);margin:8px 0 4px">${state.newLevel.name}</div>
      <div style="font-size:13px;color:var(--text-light);margin-bottom:20px">New level unlocked!</div>
      <button class="btn-primary" onclick="playClick();state.showLevelUp=false;render()">Keep going, you're Toasty! 🔥</button>
    </div>
  </div>`;
}

// ---- Daily Life Tracker ----

function renderTracker() {
  checkDayReset();
  const completed = state.habits.filter(h => h.completed).length;
  const percent = Math.round((completed / state.habits.length) * 100);
  
  return `<div class="screen">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
      <div style="font-size:20px;font-weight:900;color:var(--text-dark)">Daily Habits 📅</div>
      <div style="font-size:12px;color:var(--text-light);font-weight:700">${completed}/${state.habits.length} done</div>
    </div>
    
    <div class="progress-bar-container">
      <div class="progress-bar-fill" style="width:${percent}%"></div>
    </div>
    
    <div style="margin-top:16px;display:flex;flex-direction:column;gap:10px">
      ${state.habits.map(h => `
        <div class="habit-item ${h.completed ? 'habit-complete' : ''}">
          <input type="checkbox" class="habit-checkbox" ${h.completed ? 'checked' : ''} 
            onchange="toggleHabit(${h.id})" />
          <div class="habit-label">${h.emoji} ${escHtml(h.name)}</div>
        </div>
      `).join("")}
    </div>
  </div>`;
}

// ---- Plant Garden ----

function renderGarden() {
  updatePlantHealth();
  return `<div class="screen">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
      <div style="font-size:20px;font-weight:900;color:var(--text-dark)">Plant Garden 🪴</div>
      <button class="btn-garden-shop" onclick="playClick();state.plantShopOpen=!state.plantShopOpen;render()">🛍️ Shop</button>
    </div>
    
    ${state.plantShopOpen ? `
      <div class="garden-shop">
        <div style="font-size:14px;font-weight:800;color:var(--text-dark);margin-bottom:12px">Buy a Plant (${state.points} pts)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:8px">
          ${PLANT_SHOP.map(p => `
            <button class="plant-shop-item" onclick="playClick();buyPlant(${p.id})" title="${p.name} - ${p.cost} pts">
              <div style="font-size:32px">${p.emoji}</div>
              <div style="font-size:11px;font-weight:700;color:var(--text-dark)">${p.cost}pts</div>
            </button>
          `).join("")}
        </div>
      </div>
    ` : ""}
    
    <div style="margin-top:16px">
      ${state.plants.length === 0 ? `
        <div style="text-align:center;padding:40px 20px;color:var(--text-light);font-size:13px;font-weight:700">
          <div style="font-size:48px;margin-bottom:8px">🌱</div>
          No plants yet — buy one from the shop!
        </div>
      ` : `
        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:12px">
          ${state.plants.map(plant => {
            const status = getPlantStatus(plant);
            const statusClass = status === 'healthy' ? 'plant-healthy' : status === 'thirsty' ? 'plant-thirsty' : status === 'wilted' ? 'plant-wilted' : 'plant-dead';
            return `
              <div class="plant-card ${statusClass}">
                <div style="font-size:36px;margin-bottom:8px">${plant.emoji}</div>
                <div style="font-size:11px;font-weight:700;color:var(--text-dark);margin-bottom:4px">${escHtml(plant.name)}</div>
                ${status !== 'dead' ? `
                  ${plant.lastWatered === todayStr() ? `
                    <div style="font-size:11px;font-weight:700;color:#059669;text-align:center">Blooming 🌸</div>
                  ` : `
                    <button class="btn-water" onclick="waterPlant(${plant.id})">💧 Water</button>
                  `}
                ` : ""}
                ${status === 'thirsty' ? `<div style="font-size:11px;color:#B45309">Thirsty!</div>` : ""}
                ${status === 'wilted' ? `<div style="font-size:11px;color:#DC2626">⚠️ Wilting!</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      `}
    </div>
  </div>`;
}

// ---- Collab Board ----

function renderCollab() {
  const room = state.collabRooms.find(r => r.code === state.currentRoomCode);
  
  if (!room) {
    return `<div class="screen">
      <div style="font-size:20px;font-weight:900;color:var(--text-dark);margin-bottom:16px">Collab Board 👥</div>
      
      <button class="btn-collab-action" onclick="playClick();state.showCreateRoomInput=!state.showCreateRoomInput;render()">
        ➕ Create New Room
      </button>
      
      ${state.showCreateRoomInput ? `
        <div style="margin-top:12px;display:flex;gap:8px">
          <input type="text" class="collab-input" placeholder="Room name" 
            value="${escHtml(state.newRoomName)}" 
            oninput="state.newRoomName=this.value" 
            maxlength="40" style="flex:1" />
          <button class="btn-small" onclick="playClick();createCollabRoom(state.newRoomName)">Create</button>
        </div>
      ` : ""}
      
      <button class="btn-collab-action" onclick="playClick();state.showJoinRoomInput=!state.showJoinRoomInput;render()">
        🔗 Join Room
      </button>
      
      ${state.showJoinRoomInput ? `
        <div style="margin-top:12px;display:flex;gap:8px">
          <input type="text" class="collab-input" placeholder="Enter room code" 
            value="${escHtml(state.joinRoomCode)}" 
            oninput="state.joinRoomCode=this.value" 
            maxlength="6" style="flex:1" />
          <button class="btn-small" onclick="playClick();joinCollabRoom(state.joinRoomCode)">Join</button>
        </div>
      ` : ""}
      
      ${state.collabRooms.length > 0 ? `
        <div style="margin-top:20px">
          <div style="font-size:14px;font-weight:800;color:var(--text-dark);margin-bottom:12px">Your Rooms</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${state.collabRooms.map(r => `
              <button class=\"room-card\" onclick=\"playClick();state.currentRoomCode='${r.code}';render()\">
                <div style="font-weight:800;color:var(--text-dark)">${escHtml(r.name)}</div>
                <div style="font-size:11px;color:var(--text-mid)">Code: ${r.code} • ${r.members.length} member${r.members.length!==1?'s':''}</div>
              </button>
            `).join("")}
          </div>
        </div>
      ` : ""}
    </div>`;
  }
  
  // In room view
  const cols = { todo: "To Do", doing: "In Progress", done: "Done" };
  return `<div class="screen">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
      <div>
        <div style="font-size:18px;font-weight:900;color:var(--text-dark)">${escHtml(room.name)} 👥</div>
        <div style="font-size:11px;color:var(--text-light)">Code: ${room.code}</div>
      </div>
      <button class=\"btn-small\" onclick=\"playClick();state.currentRoomCode=null;render()\">Leave</button>
    </div>
    
    <div style="display:flex;gap:12px;overflow-x:auto;padding-bottom:10px">
      ${Object.keys(cols).map(colId => {
        const cards = room.cards.filter(c => c.col === colId);
        return `
          <div style="min-width:280px;background:linear-gradient(135deg,#DBEAFE,#E0E7FF);border-radius:12px;padding:12px;border:1px solid #BFDBFE">
            <div style="font-weight:800;color:var(--text-dark);margin-bottom:10px">${cols[colId]} (${cards.length})</div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${cards.map(c => `
                <div style="background:rgba(255,255,255,0.8);padding:10px;border-radius:8px;font-size:12px;border:1px solid #BFDBFE">
                  <div style="font-weight:700;color:var(--text-dark)">${escHtml(c.title)}</div>
                  ${c.desc ? `<div style="color:var(--text-mid);font-size:11px;margin-top:4px">${escHtml(c.desc)}</div>` : ""}
                  ${colId !== 'todo' ? `<button class="btn-small" style="margin-top:6px;width:100%" onclick="playClick();moveCollabCard('${room.code}',${c.id},-1)">\u2190 Back</button>` : ""}
                  ${colId !== 'done' ? `<button class="btn-small" style="margin-top:6px;width:100%" onclick="playClick();moveCollabCard('${room.code}',${c.id},1)">${colId === 'doing' ? 'Done \u2713' : 'Start \u2192'}</button>` : ""}
                  ${c.completedBy ? `<div style="font-size:10px;color:var(--success);margin-top:6px;font-weight:700">✓ ${escHtml(c.completedBy)}</div>` : ""}
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  </div>`;
}

// ---- Main Render ----

function render() {
  const app = document.getElementById("app");
  let html  = ``;

  // Quote screen takes over everything
  if (state.showQuoteScreen && state.quote) {
    html += renderQuoteScreen();
    app.innerHTML = html;
    return;
  }

  // Sidebar navigation
  html += renderNav();

  // Main content area
  html += `<div style="flex:1;display:flex;flex-direction:column">`;
  html += renderStatsBar();
  html += `<div class="main-content">`;

  if      (state.screen === "board")    html += renderBoard();
  else if (state.screen === "tracker")  html += renderTracker();
  else if (state.screen === "garden")   html += renderGarden();
  else if (state.screen === "collab")   html += renderCollab();
  else if (state.screen === "vibes")    html += renderVibes();

  html += `</div></div>`;

  if (state.showAddCard)                   html += renderAddCardPanel();
  if (state.showLevelUp && state.newLevel) html += renderLevelUpModal();
  if (state.showToast && state.toastMessage) html += renderToast();

  app.innerHTML = html;

  // Re-attach event listeners after DOM update
  const titleInput = document.getElementById("card-title-input");
  if (titleInput) {
    titleInput.focus();
    titleInput.addEventListener("keydown", e => { if (e.key === "Enter") addCard(); });
  }
}
