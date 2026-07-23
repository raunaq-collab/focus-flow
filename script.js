const STORAGE_KEY = "focusFlow.v1";

const DURATIONS = { focus: 25, short: 5, long: 15 };
const RING_CIRCUMFERENCE = 2 * Math.PI * 100;

const state = load() || {
  tasks: [],
  activeTaskId: null,
  stats: { date: todayStr(), focusSessionsToday: 0, streak: 0, lastCompletedDate: null },
};

let mode = "focus";
let totalSeconds = DURATIONS.focus * 60;
let remaining = totalSeconds;
let timerId = null;
let running = false;

const el = {
  modeSwitch: document.getElementById("modeSwitch"),
  timeDisplay: document.getElementById("timeDisplay"),
  ringProgress: document.getElementById("ringProgress"),
  startPauseBtn: document.getElementById("startPauseBtn"),
  resetBtn: document.getElementById("resetBtn"),
  sessionCount: document.getElementById("sessionCount"),
  streak: document.getElementById("streak"),
  taskForm: document.getElementById("taskForm"),
  taskInput: document.getElementById("taskInput"),
  taskList: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  toast: document.getElementById("toast"),
};

el.ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function rolloverDayIfNeeded() {
  const today = todayStr();
  if (state.stats.date !== today) {
    state.stats.date = today;
    state.stats.focusSessionsToday = 0;
    save();
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function updateDisplay() {
  el.timeDisplay.textContent = formatTime(remaining);
  const progress = 1 - remaining / totalSeconds;
  el.ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  document.title = running ? `${formatTime(remaining)} · Focus Flow` : "Focus Flow";
}

function setMode(newMode) {
  mode = newMode;
  totalSeconds = DURATIONS[mode] * 60;
  remaining = totalSeconds;
  running = false;
  clearInterval(timerId);
  el.startPauseBtn.textContent = "Start";
  [...el.modeSwitch.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  updateDisplay();
}

function tick() {
  remaining -= 1;
  updateDisplay();
  if (remaining <= 0) {
    clearInterval(timerId);
    running = false;
    el.startPauseBtn.textContent = "Start";
    handleSessionComplete();
  }
}

function toggleStartPause() {
  if (running) {
    running = false;
    clearInterval(timerId);
    el.startPauseBtn.textContent = "Start";
  } else {
    running = true;
    el.startPauseBtn.textContent = "Pause";
    timerId = setInterval(tick, 1000);
  }
}

function resetTimer() {
  running = false;
  clearInterval(timerId);
  remaining = totalSeconds;
  el.startPauseBtn.textContent = "Start";
  updateDisplay();
}

function handleSessionComplete() {
  playChime();

  if (mode === "focus") {
    rolloverDayIfNeeded();
    state.stats.focusSessionsToday += 1;

    const today = todayStr();
    if (state.stats.lastCompletedDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = yesterday.toISOString().slice(0, 10);
      state.stats.streak = state.stats.lastCompletedDate === yStr ? state.stats.streak + 1 : 1;
      state.stats.lastCompletedDate = today;
    }

    if (state.activeTaskId) {
      const task = state.tasks.find((t) => t.id === state.activeTaskId);
      if (task) task.pomos += 1;
    }

    save();
    renderStats();
    renderTasks();
    showToast("Focus session complete — nice work! 🎉");
  } else {
    showToast("Break's over. Ready to focus?");
  }
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    /* audio not available */
  }
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add("show");
  setTimeout(() => el.toast.classList.remove("show"), 2600);
}

function renderStats() {
  rolloverDayIfNeeded();
  el.sessionCount.textContent = `${state.stats.focusSessionsToday} focus session${state.stats.focusSessionsToday === 1 ? "" : "s"} completed today`;
  el.streak.textContent = `🔥 ${state.stats.streak} day streak`;
}

function renderTasks() {
  el.taskList.innerHTML = "";
  el.emptyState.style.display = state.tasks.length ? "none" : "block";

  state.tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "") + (task.id === state.activeTaskId ? " active" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      if (task.done && state.activeTaskId === task.id) state.activeTaskId = null;
      save();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.title;
    text.title = "Click to set as active task";
    text.addEventListener("click", () => {
      if (task.done) return;
      state.activeTaskId = state.activeTaskId === task.id ? null : task.id;
      save();
      renderTasks();
    });

    const pomos = document.createElement("span");
    pomos.className = "task-pomos";
    pomos.textContent = task.pomos > 0 ? `🍅 ${task.pomos}` : "";

    const del = document.createElement("button");
    del.className = "task-delete";
    del.textContent = "✕";
    del.addEventListener("click", () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      if (state.activeTaskId === task.id) state.activeTaskId = null;
      save();
      renderTasks();
    });

    li.append(checkbox, text, pomos, del);
    el.taskList.appendChild(li);
  });
}

el.modeSwitch.addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-btn");
  if (!btn) return;
  setMode(btn.dataset.mode);
});

el.startPauseBtn.addEventListener("click", toggleStartPause);
el.resetBtn.addEventListener("click", resetTimer);

el.taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = el.taskInput.value.trim();
  if (!title) return;
  state.tasks.push({ id: crypto.randomUUID(), title, done: false, pomos: 0 });
  el.taskInput.value = "";
  save();
  renderTasks();
});

setMode("focus");
renderStats();
renderTasks();
