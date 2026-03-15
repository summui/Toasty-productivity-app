// ============================================
//   TOASTY 🍞🔥 — Confetti & Animations
// ============================================

const CONFETTI_COLORS = ["#F97316", "#F59E0B", "#EF4444", "#FCD34D", "#FB7185"];

/** Spawn a full confetti explosion across the screen */
function spawnConfetti() {
  for (let i = 0; i < 60; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = Math.random() * 100 + "vw";
    el.style.top = "-20px";
    el.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    el.style.transform = `rotate(${Math.random() * 360}deg)`;
    el.style.animationDuration = (0.8 + Math.random() * 1.5) + "s";
    el.style.animationDelay = Math.random() * 0.6 + "s";
    el.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }
}

/** Spawn a floating "+N pts" text from the center of the screen */
function spawnPts(pts) {
  const el = document.createElement("div");
  el.className = "float-pts";
  el.textContent = "+" + pts + " pts";
  el.style.left = "50%";
  el.style.top = "40%";
  el.style.transform = "translateX(-50%)";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

/** Trigger a bounce animation on a card element */
function bounceCard(cardId) {
  const el = document.getElementById("card-" + cardId);
  if (el) {
    el.classList.remove("bounce");
    void el.offsetWidth; // reflow to restart animation
    el.classList.add("bounce");
  }
}
