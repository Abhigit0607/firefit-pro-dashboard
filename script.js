// ==== DATA ====

// Core workout data for FireFit
const workouts = [
  {
    id: 1,
    title: "Push Day – Chest & Triceps",
    level: "Intermediate",
    duration: 50,
    focus: "Strength",
    exercises: [
      "Flat Barbell Bench Press – 4 x 8",
      "Incline Dumbbell Press – 3 x 10",
      "Chest Fly – 3 x 12",
      "Tricep Dips – 3 x 10",
      "Overhead Tricep Extension – 3 x 12",
    ],
  },
  {
    id: 2,
    title: "HIIT Cardio – Fat Burn",
    level: "Advanced",
    duration: 30,
    focus: "Cardio",
    exercises: [
      "Warm-up Jog – 5 min",
      "Sprint 30s / Walk 30s – 10 rounds",
      "Mountain Climbers – 3 x 30s",
      "High Knees – 3 x 30s",
      "box jump – 5 min",
    ],
  },
  {
    id: 3,
    title: "Leg Day – Quads & Glutes",
    level: "Intermediate",
    duration: 60,
    focus: "Strength",
    exercises: [
      "Back Squat – 4 x 8",
      "Leg Press – 3 x 10",
      "Walking Lunges – 3 x 12 (each leg)",
      "Romanian Deadlift – 3 x 10",
      "Glute Bridges – 3 x 12",
    ],
  },
  {
    id: 4,
    title: "Pull Day – Back & Biceps",
    level: "Intermediate",
    duration: 55,
    focus: "Strength",
    exercises: [
      "Pull-ups / Assisted Pull-ups – 4 x 6–8",
      "Barbell Row – 3 x 8",
      "Lat Pulldown – 3 x 10",
      "Seated Cable Row – 3 x 10",
      "Dumbbell Curls – 3 x 12",
    ],
  },
  {
    id: 5,
    title: "Core & Abs Finisher",
    level: "Beginner",
    duration: 25,
    focus: "Core",
    exercises: [
      "Plank – 3 x 30s",
      "Russian Twists – 3 x 20",
      "Leg Raises – 3 x 12",
      "Side Plank – 2 x 20s each side",
    ],
  },
  {
    id: 6,
    title: "Active Recovery & Mobility",
    level: "All Levels",
    duration: 20,
    focus: "Recovery",
    exercises: [
      "Foam Rolling – 5 min",
      "Hip Flexor Stretch – 2 x 30s each side",
      "Hamstring Stretch – 2 x 30s",
      "Thoracic Spine Rotation – 2 x 10 each side",
      "Child’s Pose Breathing – 2 min",
    ],
  },
];

// Simple calorie map (rough estimates)
const foodCalories = {
  banana: 105,
  egg: 78,
  milk: 120,
  rice: 200,
  chapati: 120,
  apple: 95,
};

// ==== STATE ====

let currentFilter = "All";
let currentSearch = "";
let completedWorkoutIds = [];
let timerInterval = null;
let timerSeconds = 0;
let stepsInterval = null;
let stepsCount = 0;

// LocalStorage keys
const LS_COMPLETED = "firefit_completed";
const LS_THEME = "firefit_theme";
const LS_PROFILE = "firefit_profile";
const LS_USER = "firefit_user";

// ==== UTIL ====

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2500);
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({
    top: el.offsetTop - 80,
    behavior: "smooth",
  });
}

// ==== THEME ====

function applyTheme(theme) {
  const body = document.body;
  const btn = document.getElementById("theme-toggle");
  if (theme === "light") {
    body.classList.add("light-mode");
    if (btn) btn.textContent = "☀️ Light";
  } else {
    body.classList.remove("light-mode");
    if (btn) btn.textContent = "🌙 Dark";
  }
}

function toggleTheme() {
  const current = localStorage.getItem(LS_THEME) || "dark";
  const next = current === "dark" ? "light" : "dark";
  localStorage.setItem(LS_THEME, next);
  applyTheme(next);
  showToast(`Theme switched to ${next === "dark" ? "dark" : "light"} mode`);
}

// ==== WORKOUT RENDERING ====

function getFilteredWorkouts() {
  return workouts.filter((w) => {
    const matchesFilter =
      currentFilter === "All" ? true : w.focus === currentFilter;
    const query = currentSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      w.title.toLowerCase().includes(query) ||
      w.level.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });
}

function loadWorkouts() {
  const container = document.getElementById("workout-list");
  if (!container) return;
  container.innerHTML = "";

  const visible = getFilteredWorkouts();

  visible.forEach((w) => {
    const card = document.createElement("div");
    card.className = "workout-card";

    const isCompleted = completedWorkoutIds.includes(w.id);

    card.innerHTML = `
      <div class="workout-header">
        <h4 class="workout-title">${w.title}</h4>
        <span class="workout-tag">${w.level}</span>
      </div>
      <p class="workout-meta">${w.duration} min · Focus: ${w.focus}</p>
      <div class="workout-footer">
        <span class="badge-pill">Plan ID: ${String(w.id).padStart(2, "0")}</span>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn-xs btn-complete" data-id="${w.id}">
            ${isCompleted ? "Completed ✅" : "Mark complete"}
          </button>
          <button type="button" class="btn-ghost btn-xs-ghost btn-details" data-id="${w.id}">
            Details
          </button>
        </div>
      </div>
    `;

    container.appendChild(card);
  });

  // Attach events
  container.querySelectorAll(".btn-complete").forEach((btn) => {
    btn.addEventListener("click", () => toggleComplete(btn));
    const id = Number(btn.dataset.id);
    if (completedWorkoutIds.includes(id)) {
      btn.classList.add("completed");
    }
  });

  container.querySelectorAll(".btn-details").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const workout = workouts.find((w) => w.id === id);
      if (workout) openWorkoutModal(workout);
    });
  });
}

function toggleComplete(btn) {
  btn.classList.toggle("completed");
  const completed = btn.classList.contains("completed");
  const id = Number(btn.dataset.id);

  if (completed) {
    btn.textContent = "Completed ✅";
    if (!completedWorkoutIds.includes(id)) {
      completedWorkoutIds.push(id);
    }
    showToast("Workout marked as completed");
  } else {
    btn.textContent = "Mark complete";
    completedWorkoutIds = completedWorkoutIds.filter((x) => x !== id);
    showToast("Workout marked as not completed");
  }

  saveCompletedToStorage();
  updateWorkoutTotals();
}

function updateWorkoutTotals() {
  const base = 5; // base weekly workouts shown in header
  const extra = completedWorkoutIds.length;
  const total = base + extra;

  const meta = document.getElementById("meta-workouts");
  const summary = document.getElementById("summary-total");
  const statTotal = document.getElementById("stat-total-workouts");

  if (meta) meta.textContent = `${total} sessions`;
  if (summary) summary.textContent = total;
  if (statTotal) statTotal.textContent = `${total} sessions`;

  const streakLabel = document.getElementById("streak-label");
  const streakValue = document.getElementById("streak-value");
  const streakBar = document.getElementById("streak-bar");

  const streakDays = Math.min(7, 4 + extra); // fake but reactive
  if (streakLabel) streakLabel.textContent = `${streakDays} days 🔥`;
  if (streakValue) streakValue.textContent = `${streakDays} active days`;
  if (streakBar) streakBar.style.width = `${(streakDays / 7) * 100}%`;
}

// ==== LOCAL STORAGE ====

function loadCompletedFromStorage() {
  try {
    const raw = localStorage.getItem(LS_COMPLETED);
    completedWorkoutIds = raw ? JSON.parse(raw) : [];
  } catch {
    completedWorkoutIds = [];
  }
}

function saveCompletedToStorage() {
  localStorage.setItem(LS_COMPLETED, JSON.stringify(completedWorkoutIds));
}

function saveProfileToStorage(profile) {
  localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
}

function loadProfileFromStorage() {
  try {
    const raw = localStorage.getItem(LS_PROFILE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ==== VIDEO MAPPING ====
// Videos are in SAME FOLDER as index.html & script.js

function getExerciseVideoSrc(workoutId, exerciseIndex) {
  const videoMap = {
    1: [
      "videos/flatbench.mp4", // 0 - Flat Barbell Bench Press
      "videos/inclined dumbell.mp4",   // 1 - Incline Dumbbell Press
      "videos/fly.mp4",       // 2 - Cable Fly
      "videos/dips.mp4",      // 3 - Tricep Dips
      "videos/tricep.mp4",    // 4 - Overhead Tricep Extension
    ],
    2: [
      "videos/jog.mp4",       // 0 - Warm-up Jog
      "videos/sprint.mp4",    // 1 - Sprint 30s / Walk 30s
      "videos/mountain.mp4",  // 2 - Mountain Climbers
      "videos/knees.mp4",     // 3 - High Knees
      "videos/jumps.mp4",      // 4 - Cool-down Walk
    ],
    3: [
      "videos/squat.mp4",     // 0 - Back Squat
      "videos/legpress.mp4",  // 1 - Leg Press
      "videos/lunges.mp4",    // 2 - Walking Lunges
      "videos/rdl.mp4",       // 3 - Romanian Deadlift
      "videos/glute.mp4",     // 4 - Glute Bridges
    ],
    4: [
      "videos/pullups.mp4",   // 0 - Pull-ups / Assisted Pull-ups
      "videos/.mp4",       // 1 - Barbell Row
      "videos/pulldown.mp4",  // 2 - Lat Pulldown
      "videos/cable.mp4",     // 3 - Seated Cable Row
      "videos/curls.mp4",     // 4 - Dumbbell Curls
    ],
    5: [
      "videos/plank.mp4",     // 0 - Plank
      "videos/deadbug.mp4",   // 1 - Dead Bug
      "videos/twist.mp4",     // 2 - Russian Twists
      "videos/legraise.mp4",  // 3 - Leg Raises
      "videos/sideplank.mp4", // 4 - Side Plank
    ],
    6: [
      "videos/foam.mp4",      // 0 - Foam Rolling
      "videos/hip.mp4",       // 1 - Hip Flexor Stretch
      "videos/hams.mp4",      // 2 - Hamstring Stretch
      "videos/tspine.mp4",    // 3 - Thoracic Spine Rotation
      "videos/child.mp4",     // 4 - Child’s Pose Breathing
    ],
  };

  const list = videoMap[workoutId];
  if (!list) return null;
  return list[exerciseIndex] || null;
}

// ==== WORKOUT MODAL (ONLY LIST + PLAY BUTTON) ====

function openWorkoutModal(workout) {
  const modal = document.getElementById("workout-modal");
  const titleEl = document.getElementById("workout-modal-title");
  const metaEl = document.getElementById("workout-modal-meta");
  const listEl = document.getElementById("workout-modal-list");

  if (!modal || !titleEl || !metaEl || !listEl) return;

  titleEl.textContent = workout.title;
  metaEl.textContent = `${workout.duration} min · ${workout.level} · ${workout.focus}`;
  listEl.innerHTML = "";

  workout.exercises.forEach((ex, index) => {
    const li = document.createElement("li");
    li.className = "exercise-row";
    li.innerHTML = `
      <span class="exercise-text">${ex}</span>
      <button type="button" class="exercise-play-btn">▶</button>
    `;

    const playBtn = li.querySelector(".exercise-play-btn");
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const src = getExerciseVideoSrc(workout.id, index);
      if (src) {
        openVideoModal(workout, ex, src);
      } else {
        alert("Video for this exercise is not added yet.");
      }
    });

    listEl.appendChild(li);
  });

  modal.classList.remove("hidden");
}

function closeWorkoutModal() {
  const modal = document.getElementById("workout-modal");
  if (modal) modal.classList.add("hidden");
}

// ==== VIDEO MODAL ====

function openVideoModal(workout, exerciseName, src) {
  const modal = document.getElementById("video-modal");
  const titleEl = document.getElementById("video-modal-title");
  const player = document.getElementById("video-modal-player");
  if (!modal || !titleEl || !player) return;

  titleEl.textContent = `${workout.title} · ${exerciseName}`;
  player.src = src;
  player.play().catch(() => {});

  modal.classList.remove("hidden");
}

function closeVideoModal() {
  const modal = document.getElementById("video-modal");
  const player = document.getElementById("video-modal-player");
  if (modal) modal.classList.add("hidden");
  if (player) {
    player.pause();
    player.removeAttribute("src");
  }
}

// ==== LOGIN MODAL ====

function openLoginModal() {
  const modal = document.getElementById("login-modal");
  if (modal) modal.classList.remove("hidden");
}

function closeLoginModal() {
  const modal = document.getElementById("login-modal");
  if (modal) modal.classList.add("hidden");
}

function handleLoginSubmit(e) {
  e.preventDefault();

  const email = e.target.querySelector('input[type=\"email\"]').value;

  const username = email.split('@')[0];

  localStorage.setItem(LS_USER, username);

  closeLoginModal();

  updateUserUI();

  showToast(`Welcome back, ${username}`);
}

// ==== SESSION START ====

function startSession() {
  showToast("Workout session started successfully.");
}

// ==== BMI CALCULATOR + PROFILE ====

function calculateBMI() {
  const nameEl = document.getElementById("profile-name");
  const heightEl = document.getElementById("profile-height");
  const weightEl = document.getElementById("profile-weight");
  const goalEl = document.getElementById("profile-goal");
  const resultEl = document.getElementById("bmi-result");
  const catEl = document.getElementById("bmi-category");

  const height = Number(heightEl?.value || 0);
  const weight = Number(weightEl?.value || 0);

  if (!height || !weight) {
    if (resultEl) resultEl.textContent = "BMI: —";
    if (catEl) catEl.textContent = "Enter height and weight to calculate BMI.";
    return;
  }

  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);
  const rounded = bmi.toFixed(1);

  let category = "";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal weight";
  else if (bmi < 30) category = "Overweight";
  else category = "Obese";

  if (resultEl) resultEl.textContent = `BMI: ${rounded}`;
  if (catEl) catEl.textContent = `Category: ${category}`;

  const profile = {
    name: nameEl?.value || "",
    height,
    weight,
    goal: Number(goalEl?.value || 0) || null,
  };
  saveProfileToStorage(profile);
  showToast("Profile updated & BMI calculated");
}

function restoreProfile() {
  const profile = loadProfileFromStorage();
  if (!profile) return;
  const nameEl = document.getElementById("profile-name");
  const heightEl = document.getElementById("profile-height");
  const weightEl = document.getElementById("profile-weight");
  const goalEl = document.getElementById("profile-goal");

  if (nameEl) nameEl.value = profile.name || "";
  if (heightEl && profile.height) heightEl.value = profile.height;
  if (weightEl && profile.weight) weightEl.value = profile.weight;
  if (goalEl && profile.goal) goalEl.value = profile.goal;
}

// ==== CALORIE COUNTER ====

function updateCalories() {
  const select = document.getElementById("food-select");
  const qtyInput = document.getElementById("food-qty");
  const result = document.getElementById("calorie-result");
  if (!select || !qtyInput || !result) return;

  const key = select.value;
  const base = foodCalories[key] || 0;
  const qty = Number(qtyInput.value || 1);
  if (!base || !qty) {
    result.textContent = "Total calories: —";
    return;
  }
  const total = base * qty;
  result.textContent = `Total calories: ${total} kcal`;
}

// ==== TIMER ====

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateTimerDisplay() {
  const el = document.getElementById("timer-display");
  if (el) el.textContent = formatTime(timerSeconds);
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    timerSeconds += 1;
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  pauseTimer();
  timerSeconds = 0;
  updateTimerDisplay();
}

// ==== STEP COUNTER (SIMULATED) ====

function updateStepsDisplay() {
  const el = document.getElementById("steps-display");
  if (el) el.textContent = `${stepsCount} steps`;
}

function startSteps() {
  if (stepsInterval) return;
  stepsInterval = setInterval(() => {
    const delta = Math.floor(3 + Math.random() * 7);
    stepsCount += delta;
    updateStepsDisplay();
  }, 1000);
}

function stopSteps() {
  if (stepsInterval) {
    clearInterval(stepsInterval);
    stepsInterval = null;
  }
}

// ==== INIT ====

function attachEventListeners() {
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  const searchInput = document.getElementById("workout-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentSearch = e.target.value || "";
      loadWorkouts();
    });
  }

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document
        .querySelectorAll(".chip")
        .forEach((c) => c.classList.remove("chip-active"));
      chip.classList.add("chip-active");
      currentFilter = chip.dataset.filter || "All";
      loadWorkouts();
    });
  });

  // Timer buttons
  const tStart = document.getElementById("timer-start");
  const tPause = document.getElementById("timer-pause");
  const tReset = document.getElementById("timer-reset");
  if (tStart) tStart.addEventListener("click", startTimer);
  if (tPause) tPause.addEventListener("click", pauseTimer);
  if (tReset) tReset.addEventListener("click", resetTimer);

  // Steps
  const sStart = document.getElementById("steps-start");
  const sStop = document.getElementById("steps-stop");
  if (sStart) sStart.addEventListener("click", startSteps);
  if (sStop) sStop.addEventListener("click", stopSteps);
}

function initTheme() {
  const saved = localStorage.getItem(LS_THEME) || "dark";
  applyTheme(saved);
}

function initSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  window.addEventListener("load", () => {
    setTimeout(() => {
      splash.classList.add("hidden");
    }, 600);
  });
}

function initChart() {
  const ctx = document.getElementById("progressChart");

  if (!ctx) return;

  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [
        {
          label: "Calories Burned",
          data: [320, 210, 450, 500, 380, 290, 150],
          borderColor: "#f97316",
          backgroundColor: "rgba(249,115,22,0.2)",
          tension: 0.4,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "#e5e7eb",
          },
        },
      },
      scales: {
        y: {
          ticks: {
            color: "#9ca3af",
          },
        },
        x: {
          ticks: {
            color: "#9ca3af",
          },
        },
      },
    },
  });
}

function updateUserUI() {
  const username = localStorage.getItem(LS_USER);

  const navActions = document.querySelector(".nav-actions");

  if (!navActions || !username) return;

  navActions.innerHTML = `
    <div style="
      display:flex;
      align-items:center;
      gap:10px;
    ">
      <div style="
        width:38px;
        height:38px;
        border-radius:50%;
        background:linear-gradient(135deg,#f97316,#dc2626);
        display:flex;
        align-items:center;
        justify-content:center;
        font-weight:700;
        color:white;
      ">
        ${username.charAt(0).toUpperCase()}
      </div>

      <span style="font-size:0.85rem;">
        ${username}
      </span>

      <button class="btn-ghost btn-xs-ghost" onclick="logoutUser()">
        Logout
      </button>
    </div>
  `;
}
function logoutUser() {
  localStorage.removeItem(LS_USER);
  location.reload();
}

function init() {
  initSplash();
  initTheme();
  attachEventListeners();
  loadCompletedFromStorage();
  loadWorkouts();
  updateWorkoutTotals();
  restoreProfile();
  updateTimerDisplay();
  updateStepsDisplay();
  initChart();
  updateUserUI();
}

// Run
init();
