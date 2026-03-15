// ============================================
//   TOASTY 🍞🔥 — Daily Quote Logic
// ============================================

function initQuote() {
  const today     = todayStr();
  const savedDate = storageLoad("quoteDate", null);

  if (savedDate === today) {
    state.quote = storageLoad("todayQuote", null);
    if (!state.quoteShownThisSession) {
      state.showQuoteScreen = true;
    }
    return;
  }

  let seen     = storageLoad("seenQuotes", []);
  const unseen = QUOTES.filter(q => !seen.includes(q.id));
  const pool   = unseen.length ? unseen : QUOTES;
  const q      = pool[Math.floor(Math.random() * pool.length)];

  if (!unseen.length) seen = [];
  seen = [...seen, q.id];

  storageSave("seenQuotes", seen);
  state.seenQuotes = seen;
  state.quote      = q;
  storageSave("todayQuote", q);
  storageSave("quoteDate", today);

  state.showQuoteScreen       = true;
  state.quoteShownThisSession = false;
}

function dismissQuote() {
  state.showQuoteScreen       = false;
  state.quoteShownThisSession = true;
  render();
}

function showTodayQuote() {
  if (!state.quote) return;
  state.showQuoteScreen = true;
  render();
}

function toggleSave(quoteId) {
  const q = QUOTES.find(q => q.id === quoteId)
         || state.savedQuotes.find(s => s.id === quoteId);
  if (!q) return;
  const already = state.savedQuotes.find(s => s.id === quoteId);
  if (already) {
    state.savedQuotes = state.savedQuotes.filter(s => s.id !== quoteId);
  } else {
    state.savedQuotes = [q, ...state.savedQuotes];
  }
  storageSave("savedQuotes", state.savedQuotes);
  render();
}

function isSaved(quoteId) {
  return state.savedQuotes.some(s => s.id === quoteId);
}

function shareQuote(quoteId, withVibe) {
  const q = QUOTES.find(q => q.id === quoteId)
          || state.savedQuotes.find(s => s.id === quoteId);
  if (!q) return;
  const msg = withVibe
    ? '"' + q.text + '" — ' + q.author + '\n\nHey I thought this would motivate you today 💛 keep going!\nSent with love from Toasty 🍞🔥'
    : '"' + q.text + '" — ' + q.author + '\n\nSent from Toasty 🍞🔥';
  if (navigator.share) {
    navigator.share({ text: msg }).catch(() => {});
  } else {
    prompt("Copy this to share:", msg);
  }
}
