import { createTimer, formatTime } from './timer.js';
import { computePersonalBest, computeGoldSplits, formatDelta, finishRun } from './splits.js';
import { createStore } from './store.js';

const store = createStore();
const timer = createTimer();
let currentRoute = null;
let rafId = null;
let showGold = false;

const sections = {
  home: document.getElementById('home'),
  timer: document.getElementById('timer'),
  help: document.getElementById('help'),
};

function show(sectionName) {
  Object.values(sections).forEach((s) => (s.hidden = true));
  sections[sectionName].hidden = false;
}

function announce(text) {
  const live = document.getElementById('live-region');
  if (live) live.textContent = text;
}

function updateTimerDisplay() {
  const elapsed = timer.getElapsed();
  const display = document.getElementById('timer-display');
  display.textContent = formatTime(elapsed);
  display.setAttribute('datetime', elapsed.toString());
  rafId = requestAnimationFrame(updateTimerDisplay);
}

function startTimerLoop() {
  if (rafId) return;
  rafId = requestAnimationFrame(updateTimerDisplay);
}

function stopTimerLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function renderHome() {
  const runs = store.allRuns();
  const routeMap = new Map();
  runs.forEach((r) => {
    if (!routeMap.has(r.routeName) || new Date(r.date) > new Date(routeMap.get(r.routeName).date)) {
      routeMap.set(r.routeName, r);
    }
  });
  const routes = Array.from(routeMap.values()).sort((a, b) => new Date(b.date) - new Date(a.date));
  const list = document.getElementById('route-list');
  list.innerHTML = '';
  if (routes.length === 0) {
    list.innerHTML = '<p class="empty">No routes yet. Create one below.</p>';
  } else {
    routes.forEach((r) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <button class="route-btn" data-route="${escapeHtml(r.routeName)}">
          <strong>${escapeHtml(r.routeName)}</strong>
          <span class="meta">${formatTime(r.totalMs)} — ${new Date(r.date).toLocaleString()}</span>
        </button>
      `;
      list.appendChild(li);
    });
    list.querySelectorAll('.route-btn').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function navigate(routeName) {
  currentRoute = routeName;
  timer.setRouteName(routeName);
  timer.reset();
  show('timer');
  renderTimer();
  announce(`Loaded route ${routeName}`);
}

function renderTimer() {
  const runs = store.loadRuns(currentRoute);
  const pb = computePersonalBest(runs, currentRoute);
  const gold = computeGoldSplits(runs, currentRoute);
  const splits = timer.getSplits();
  const isRunning = timer.isRunning();

  document.getElementById('current-route').textContent = currentRoute;
  document.getElementById('btn-start-pause').textContent = isRunning ? 'Pause' : 'Start';
  document.getElementById('btn-start-pause').setAttribute('aria-pressed', isRunning.toString());

  const tbody = document.getElementById('splits-body');
  tbody.innerHTML = '';

  if (splits.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">Press Space or Start, then S to add splits</td></tr>';
  } else {
    splits.forEach((s, i) => {
      const pbSplit = pb ? pb.splits[i] : null;
      const goldSplit = gold[i];
      const pbDelta = pbSplit ? s.timeMs - pbSplit.timeMs : null;
      const goldDelta = goldSplit ? s.segmentMs - goldSplit.segmentMs : null;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${s.splitNumber}</td>
        <td>${formatTime(s.timeMs)}</td>
        <td>${formatTime(s.segmentMs)}</td>
        <td class="delta ${pbDelta !== null ? (pbDelta >= 0 ? 'slower' : 'faster') : ''}">${formatDelta(pbDelta)}</td>
        <td class="delta ${goldDelta !== null ? (goldDelta >= 0 ? 'slower' : 'faster') : ''}">${formatDelta(goldDelta)}</td>
        <td>${showGold && goldSplit ? formatTime(goldSplit.segmentMs) : ''}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  if (pb) {
    document.getElementById('pb-summary').textContent =
      `Personal Best: ${formatTime(pb.totalMs)} (${new Date(pb.date).toLocaleString()})`;
  } else {
    document.getElementById('pb-summary').textContent = 'Personal Best: —';
  }

  if (gold.length) {
    const goldContainer = document.getElementById('gold-summary');
    goldContainer.innerHTML = '<strong>Gold Splits:</strong> ' + gold.map(g => `${g.splitNumber}: ${formatTime(g.segmentMs)}`).join(' | ');
  } else {
    document.getElementById('gold-summary').textContent = '';
  }
}

function showHome() {
  currentRoute = null;
  stopTimerLoop();
  timer.reset();
  show('home');
  renderHome();
}

function toggleTimer() {
  const wasRunning = timer.isRunning();
  if (wasRunning) {
    timer.pause();
    stopTimerLoop();
    announce('Paused');
  } else {
    timer.start();
    startTimerLoop();
    announce('Started');
  }
  renderTimer();
}

function addSplit() {
  if (!timer.isRunning()) {
    announce('Timer not running');
    return;
  }
  const split = timer.split();
  announce(`Split ${split.splitNumber}: ${formatTime(split.segmentMs)}`);
  renderTimer();
}

function resetRun() {
  stopTimerLoop();
  timer.reset();
  announce('Run reset');
  renderTimer();
}

function finishAndSave() {
  if (!timer.isRunning() && timer.getElapsed() === 0) return;
  if (timer.isRunning()) {
    timer.pause();
    stopTimerLoop();
  }
  const totalMs = timer.getElapsed();
  const run = finishRun(currentRoute, timer.getSplits(), totalMs);
  store.saveRun(currentRoute, run);
  announce(`Run saved: ${formatTime(totalMs)}`);
  timer.reset();
  renderTimer();
}

function exportData() {
  const data = store.exportJSON();
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `speedrun-${currentRoute || 'all'}-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  announce('Exported JSON');
}

function importData() {
  const input = document.getElementById('import-file');
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const result = store.importJSON(reader.result);
      announce(`Imported ${result.imported} runs`);
      renderHome();
      showHome();
    } catch (e) {
      announce('Import failed: invalid JSON');
    }
    input.value = '';
  };
  reader.readAsText(file);
}

function handleKeydown(e) {
  if (e.target.matches('input, textarea, select')) return;
  const key = e.key;
  if (key === ' ') {
    e.preventDefault();
    if (!sections.timer.hidden) toggleTimer();
  } else if (key.toLowerCase() === 's') {
    if (!sections.timer.hidden) addSplit();
  } else if (key.toLowerCase() === 'r') {
    if (!sections.timer.hidden) resetRun();
  } else if (key.toLowerCase() === 'e') {
    if (!sections.timer.hidden) exportData();
  } else if (key.toLowerCase() === 'i') {
    document.getElementById('import-file').click();
  } else if (key.toLowerCase() === 'g') {
    if (!sections.timer.hidden) {
      showGold = !showGold;
      renderTimer();
    }
  } else if (key === 'Escape') {
    if (!sections.timer.hidden) showHome();
    else if (!sections.help.hidden) show('home');
  } else if (key.toLowerCase() === 'h') {
    if (sections.help.hidden) show('help'); else showHome();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-create-route').addEventListener('click', () => {
    const name = document.getElementById('new-route-name').value.trim();
    if (!name) return;
    currentRoute = name;
    timer.setRouteName(name);
    timer.reset();
    document.getElementById('new-route-name').value = '';
    show('timer');
    renderTimer();
    announce(`Created route ${name}`);
  });

  document.getElementById('btn-start-pause').addEventListener('click', toggleTimer);
  document.getElementById('btn-split').addEventListener('click', addSplit);
  document.getElementById('btn-reset').addEventListener('click', resetRun);
  document.getElementById('btn-finish').addEventListener('click', finishAndSave);
  document.getElementById('btn-export').addEventListener('click', exportData);
  document.getElementById('btn-import-trigger').addEventListener('click', () => document.getElementById('import-file').click());
  document.getElementById('import-file').addEventListener('change', importData);
  document.getElementById('btn-home').addEventListener('click', showHome);
  document.getElementById('btn-help').addEventListener('click', () => show('help'));
  document.getElementById('btn-close-help').addEventListener('click', showHome);

  document.addEventListener('keydown', handleKeydown);

  showHome();
});
