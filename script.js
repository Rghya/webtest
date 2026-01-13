const timerEl = document.getElementById("timer");
const targetDate = new Date("May 16, 2028 00:00:00").getTime();

setInterval(() => {
  const now = Date.now();
  let diff = targetDate - now;
  if (diff < 0) diff = 0;

  const totalSeconds = Math.floor(diff / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hours = totalHours % 24;
  const totalDays = Math.floor(totalHours / 24);

  const years = Math.floor(totalDays / 365);
  const months = Math.floor((totalDays % 365) / 30);
  const days = (totalDays % 365) % 30;

  timerEl.innerHTML = `
    Time Left :
    ${years}Y ${months}M ${days}D
    ${hours}H ${minutes}M ${seconds}S
  `;
}, 1000);


/* ===== PAGE NAVIGATION (SPA) ===== */
const homePage = document.getElementById("homePage");
const notePage = document.getElementById("notePage");
const specialPage = document.getElementById("specialPage");

function showNote() {
  homePage.classList.add("hidden");
  notePage.classList.remove("hidden");
  stopHearts();
  stopFirework();
}

function showSpecial() {
  homePage.classList.add("hidden");
  specialPage.classList.remove("hidden");
  stopHearts();
  // startFirework();
}


function showHome() {
  notePage.classList.add("hidden");
  specialPage.classList.add("hidden")
  homePage.classList.remove("hidden");
  startHearts();
  stopFirework();
}


/* ===== HEART RAIN ===== */
const heartsContainer = document.querySelector(".hearts");
let heartInterval;

function startHearts() {
  heartInterval = setInterval(() => {
    const heart = document.createElement("div");
    heart.className = "heart";
    heart.innerHTML = "❤";
    heart.style.left = Math.random() * 100 + "vw";
    heart.style.animationDuration = 4 + Math.random() * 3 + "s";
    heartsContainer.appendChild(heart);

    setTimeout(() => heart.remove(), 7000);
  }, 300);
}

function stopHearts() {
  clearInterval(heartInterval);
  heartsContainer.innerHTML = "";
}


startHearts();


/* ===== DAILY NOTE FROM CSV ===== */
async function loadDailyNote() {
  try {
    const res = await fetch("daily-notes.csv");
    const text = await res.text();
    const rows = text.split("\n").slice(1);

    const today = new Date().toISOString().slice(0, 10);
    let note = "No note for today 🤍";

    rows.forEach(row => {
      const [date, msg] = row.split(",");
      if (date === today) note = msg;
    });

    document.getElementById("dailyNote").textContent = note;
  } catch {
    document.getElementById("dailyNote").textContent =
      "Failed to load note 🤍";
  }
}

loadDailyNote();

let songg = "";

async function loadDailySong() {
  const res = await fetch("daily-songs.csv");
  const text = await res.text();
  const rows = text.trim().split("\n").slice(1);

  const today = new Date().toISOString().slice(0, 10);

  for (let row of rows) {
    const [date, ...songs] = row.split(",");
    if (date.trim() === today) {
      songg = songs.join(",").trim();
      break;
    }
  }

  loadSpotifyPlaylist(songg); // ✅ CALL HERE
}

function loadSpotifyPlaylist(link) {
  const embed = link.replace(
    "open.spotify.com/",
    "open.spotify.com/embed/"
  );
  document.getElementById("spotifyEmbed").src = embed;
}

loadDailySong();





const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let rockets = [];
let particles = [];
let loopId = null;
let intervalId = null;
let running = false;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

/* ===== ROCKET ===== */
class Rocket {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height;
    this.vy = -(Math.random() * 4 + 7);
    this.targetY = Math.random() * canvas.height * 0.4 + 80;
    this.exploded = false;
    this.color = `hsl(${Math.random() * 360},100%,60%)`;
  }

  update() {
    this.y += this.vy;
    this.vy += 0.02; // gravity
    this.drawTrail();

    if (this.y <= this.targetY && !this.exploded) {
      this.exploded = true;
      explode(this.x, this.y, this.color);
    }
  }

  drawTrail() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

/* ===== PARTICLES ===== */
class Particle {
  constructor(x, y, color) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 2;
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.alpha = 1;
    this.color = color;
  }

  update() {
    this.vy += 0.05;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= 0.015;
  }

  draw() {
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function explode(x, y, color) {
  for (let i = 0; i < 160; i++) {
    particles.push(new Particle(x, y, color));
  }
}

/* ===== ANIMATION LOOP ===== */
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  rockets = rockets.filter(r => !r.exploded);
  particles = particles.filter(p => p.alpha > 0);

  rockets.forEach(r => r.update());
  particles.forEach(p => {
    p.update();
    p.draw();
  });

  loopId = requestAnimationFrame(animate);
}

/* ===== PUBLIC CONTROLS ===== */
function startFirework() {
  if (running) return;
  running = true;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  animate();

  intervalId = setInterval(() => {
    rockets.push(new Rocket());
  }, 550);
}

function stopFirework() {
  running = false;

  cancelAnimationFrame(loopId);
  clearInterval(intervalId);

  rockets = [];
  particles = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}



// /* ===== AJJ KA SPECIAL (JSON BASED) ===== */

// async function loadSpecial() {
//   const emojiEl = document.getElementById("specialEmoji");
//   const titleEl = document.getElementById("specialTitle");
//   const descEl = document.getElementById("specialDesc");
//   const challengeEl = document.getElementById("specialChallenge");

//   try {
//     const res = await fetch("specials.json", { cache: "no-store" });
//     const data = await res.json();

//     const today = new Date();
//     const key =
//       String(today.getMonth() + 1).padStart(2, "0") +
//       "-" +
//       String(today.getDate()).padStart(2, "0");

//     if (data[key]) {
//       const item = data[key];
//       emojiEl.textContent = item.emoji;
//       titleEl.textContent = item.title;
//       descEl.textContent = item.desc;
//       challengeEl.textContent = "🌟 Challenge: " + item.challenge;
//     } else {
//       emojiEl.textContent = "✨";
//       titleEl.textContent = "Nothing Special Today";
//       descEl.textContent =
//         "Even ordinary days are important. Take care 🤍";
//       challengeEl.textContent = "";
//     }

//   } catch (e) {
//     titleEl.textContent = "Unable to load special";
//     descEl.textContent = "Check your internet or file setup.";
//     challengeEl.textContent = "";
//   }
// }

// loadSpecial();


async function loadSpecialFromJSON() {
  try {
    const res = await fetch("specials.json", { cache: "no-store" });
    if (!res.ok) throw new Error("specials.json not found");

    const data = await res.json();

    const today = new Date();
    const key =
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0");

    const eventEl = document.getElementById("specialEvent");
    const historyEl = document.getElementById("specialHistory");
    const challengeEl = document.getElementById("specialChallenge");

    if (data[key]) {
      const item = data[key];

      eventEl.textContent = item.title;
      historyEl.textContent = item.desc;
      challengeEl.textContent = item.challenge;
    } else {
      eventEl.textContent = "Nothing Special Today ✨";
      historyEl.textContent = "Even ordinary days matter 🤍";
      challengeEl.textContent = "Just be present today.";
    }

  } catch (e) {
    console.error(e);
    document.getElementById("specialEvent").textContent =
      "Failed to load special";
  }
}

// load once
loadSpecialFromJSON();

(function checkDone(){
  const key = "done-" + new Date().toISOString().slice(0,10);

  if (localStorage.getItem(key)) {
    document.querySelector(".done-btn")?.remove();
    document.querySelector(".done-text")?.classList.remove("hidden");
    document.getElementById("reactionBox")?.classList.remove("locked");
  }
})();


/* ===== CARD TOGGLE ===== */
function unlock(card,next){
  card.classList.add("active");
  document.getElementById(next)?.classList.remove("locked");
  celebrate();
}

/* ===== DAILY CHALLENGE DONE ===== */
function markDone(){
  const key = "done-" + new Date().toISOString().slice(0,10);

  localStorage.setItem(key, "true");

  document.querySelector(".done-btn")?.remove();
  document.querySelector(".done-text")?.classList.remove("hidden");
  document.getElementById("reactionBox")?.classList.remove("locked");

  celebrate();
}


/* Load completion state */
(function checkDone() {
  const key = "specialDone-" + new Date().toDateString();
  if (localStorage.getItem(key)) {
    document.querySelector(".done-btn")?.remove();
    document.querySelector(".done-text")?.classList.remove("hidden");
  }
})();

/* ===== REACTIONS ===== */
function react(t){
  localStorage.setItem("react-"+Date(),t);
  if(t==="love")startHearts();
  if(t==="fire")celebrate();
  if(t==="meh")document.body.style.opacity=.85;
}


function handleStreak() {
  const today = new Date().toISOString().slice(0, 10);

  const lastVisit = localStorage.getItem("lastVisit");
  let streak = Number(localStorage.getItem("streak")) || 0;

  if (!lastVisit) {
    streak = 1; // first ever visit
  } 
  else {
    const diffDays =
      (new Date(today) - new Date(lastVisit)) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      streak += 1; // continued streak
    } 
    else if (diffDays > 1) {
      streak = 1; // streak broken
    }
    // diffDays === 0 → same day → no change
  }

  localStorage.setItem("lastVisit", today);
  localStorage.setItem("streak", streak);

  document.getElementById("streakBox").textContent =
    "🔥 Streak: " + streak + " days";
}

handleStreak();
