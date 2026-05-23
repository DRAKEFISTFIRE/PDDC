const TOTAL_ROUNDS = 4;

// 🔥 NUEVO: grid más grande
const GRID_ROWS = 4;
const GRID_COLS = 5;
const CELLS = GRID_ROWS * GRID_COLS;

const LIVES_PER_ROUND = 3;

let state = {
  round: 0,
  lives: LIVES_PER_ROUND,
  score: 0,
  phase: 'idle',
  pattern: [],
  selected: []
};

function getRoundPattern(round) {
  // 🔥 dificultad escalada real
  const base = 3;
  const size = Math.min(base + round, CELLS - 1);

  const indices = [];
  while (indices.length < size) {
    const r = Math.floor(Math.random() * CELLS);
    if (!indices.includes(r)) indices.push(r);
  }
  return indices;
}

function buildGrid() {
  const grid = document.getElementById('main-grid');
  if (!grid) return;

  grid.innerHTML = '';

  // 🔥 CSS grid dinámico
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = `repeat(${GRID_COLS}, 1fr)`;
  grid.style.gridTemplateRows = `repeat(${GRID_ROWS}, 1fr)`;
  grid.style.gap = '8px';

  for (let i = 0; i < CELLS; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.id = 'cell-' + i;

    const circle = document.createElement('div');
    circle.className = 'circle hidden';
    circle.id = 'circ-' + i;

    cell.appendChild(circle);
    cell.onclick = () => handleCellClick(i);

    grid.appendChild(cell);
  }
}

function setCircle(idx, cls) {
  const c = document.getElementById('circ-' + idx);
  if (!c) return;
  c.className = 'circle ' + cls;
}

function updateHUD() {
  const hudRound = document.getElementById('hud-round');
  const hudScore = document.getElementById('hud-score');
  const livesEl  = document.getElementById('hud-lives');
  const progFill = document.getElementById('prog-fill');

  if (hudRound) hudRound.textContent = (state.round + 1) + '/4';
  if (hudScore) hudScore.textContent = String(state.score).padStart(3, '0');

  if (livesEl) {
    livesEl.innerHTML = '';
    for (let i = 0; i < LIVES_PER_ROUND; i++) {
      const h = document.createElement('div');
      h.className = 'heart' + (i >= state.lives ? ' lost' : '');
      livesEl.appendChild(h);
    }
  }

  if (progFill) progFill.style.width = ((state.round + 1) / TOTAL_ROUNDS * 100) + '%';

  document.querySelectorAll('.round-dot').forEach((d, i) => {
    d.className = 'round-dot' + (i < state.round ? ' done' : i === state.round ? ' active' : '');
  });
}

function setMsg(text, type) {
  const el = document.getElementById('msg-box');
  if (!el) return;
  el.textContent = text;
  el.className = 'msg-box' + (type ? ' ' + type : '');
}

function setPhaseLabel(text, timeLeft) {
  const el = document.getElementById('phase-label');
  if (!el) return;
  el.innerHTML = text + (timeLeft !== undefined
    ? ' &mdash; <span id="phase-time">' + timeLeft + '</span>s'
    : '');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function showPattern() {
  state.phase = 'showing';
  const btn = document.getElementById('main-btn');
  if (btn) btn.style.display = 'none';

  const countdown = document.getElementById('countdown');
  if (countdown) countdown.textContent = '';

  for (let i = 0; i < CELLS; i++) setCircle(i, 'hidden');

  setMsg('Memoriza las posiciones activas...', '');
  setPhaseLabel('OBSERVA EL PATRÓN', 3);

  const baseDelay = 300 - state.round * 40;

  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < CELLS; i++) {
      setCircle(i, state.pattern.includes(i) ? 'fading active' : 'fading');
      await sleep(baseDelay);
      setCircle(i, 'hidden');
    }
    await sleep(200);
  }

  await sleep(200);
  for (let i of state.pattern) setCircle(i, 'active pulse showing');

  let secs = Math.max(3 - Math.floor(state.round * 0.5), 1);
  for (let s = secs; s >= 1; s--) {
    const el = document.getElementById('phase-time');
    if (el) el.textContent = s;
    await sleep(1000);
  }

  for (let i = 0; i < CELLS; i++) setCircle(i, 'hidden');
  await sleep(300);

  state.selected = [];
  state.phase = 'input';
  setPhaseLabel('REPLICA EL PATRÓN');
  setMsg('Selecciona las ' + state.pattern.length + ' posiciones activas', '');

  if (btn) btn.style.display = 'block';
  for (let i = 0; i < CELLS; i++) {
    const cell = document.getElementById('cell-' + i);
    if (cell) cell.className = 'cell';
  }
}

function handleCellClick(idx) {
  if (state.phase !== 'input') return;
  const cell = document.getElementById('cell-' + idx);
  const selIdx = state.selected.indexOf(idx);

  if (selIdx >= 0) {
    state.selected.splice(selIdx, 1);
    if (cell) cell.className = 'cell';
    setCircle(idx, 'hidden');
  } else {
    if (state.selected.length >= state.pattern.length) return;
    state.selected.push(idx);
    if (cell) cell.className = 'cell selected';
    setCircle(idx, 'active showing');
  }

  const remaining = state.pattern.length - state.selected.length;
  setMsg(
    remaining > 0 ? remaining + ' posición(es) restante(s)...' : 'Listo para confirmar',
    remaining > 0 ? '' : 'ok'
  );
}

async function confirmPattern() {
  if (state.phase !== 'input') return;
  if (state.selected.length !== state.pattern.length) {
    setMsg('Debes seleccionar exactamente ' + state.pattern.length + ' posiciones', 'warn');
    return;
  }

  state.phase = 'checking';
  const btn = document.getElementById('main-btn');
  if (btn) btn.style.display = 'none';

  const sorted_sel = [...state.selected].sort((a, b) => a - b);
  const sorted_pat = [...state.pattern].sort((a, b) => a - b);
  const correct = JSON.stringify(sorted_sel) === JSON.stringify(sorted_pat);

  if (correct) {
    for (let i of state.selected) {
      const cell = document.getElementById('cell-' + i);
      if (cell) cell.className = 'cell correct';
      setCircle(i, 'active showing');
    }
    state.score += 100 + state.round * 50;
    updateHUD();
    setMsg('PATRÓN CORRECTO — NODO NEUTRALIZADO', 'ok');
    await sleep(1200);

    state.round++;
    if (state.round >= TOTAL_ROUNDS) {
      showEndScreen(true);
    } else {
      state.lives = LIVES_PER_ROUND;
      updateHUD();
      await startRound();
    }
  } else {
    for (let i of state.selected) {
      const cell = document.getElementById('cell-' + i);
      if (cell) cell.className = 'cell ' + (!state.pattern.includes(i) ? 'wrong' : 'correct');
    }
    for (let i of state.pattern) {
      if (!state.selected.includes(i)) setCircle(i, 'active showing');
    }

    state.lives--;
    updateHUD();
    setMsg('PATRÓN INCORRECTO — ' + state.lives + ' intentos restantes', 'err');
    await sleep(1500);

    if (state.lives <= 0) {
      showEndScreen(false);
    } else {
      await showPattern();
    }
  }
}

async function startRound() {
  state.pattern  = getRoundPattern(state.round);
  state.selected = [];
  state.lives    = LIVES_PER_ROUND;
  updateHUD();
  setMsg('Ronda ' + (state.round + 1) + ' iniciando...', '');

  for (let i = 0; i < CELLS; i++) {
    const cell = document.getElementById('cell-' + i);
    if (cell) cell.className = 'cell';
    setCircle(i, 'hidden');
  }

  const countdown = document.getElementById('countdown');
  for (const n of ['3', '2', '1', '']) {
    if (countdown) countdown.textContent = n;
    await sleep(800);
  }

  await showPattern();
}

function showEndScreen(win) {
  state.phase = 'end';
  const screen    = document.getElementById('end-screen');
  const title     = document.getElementById('end-title');
  const sub       = document.getElementById('end-sub');
  const startScr  = document.getElementById('start-screen');

  if (title) title.textContent = win ? 'SISTEMA NEUTRALIZADO' : 'ACCESO DENEGADO';
  if (sub) sub.innerHTML = win
    ? 'Infiltración completada.<br>Puntuación final: ' + state.score + ' pts'
    : 'Has agotado los intentos.<br>Puntuación: ' + state.score + ' pts';
  if (screen)   screen.style.display = 'flex';
  if (startScr) startScr.style.display = 'none';

  // 🔥 Notificar a React solo si ganó
  if (win && typeof window.onGameEnd === 'function') {
    setTimeout(() => window.onGameEnd(), 1500); // pequeño delay para ver la pantalla final
  }
}

export function startGame() {
  state = { round: 0, lives: LIVES_PER_ROUND, score: 0, phase: 'idle', pattern: [], selected: [] };

  const startScreen = document.getElementById('start-screen');
  const endScreen   = document.getElementById('end-screen');
  const btn         = document.getElementById('main-btn');

  if (startScreen) startScreen.style.display = 'none';
  if (endScreen)   endScreen.style.display   = 'none';
  if (btn)         btn.onclick = confirmPattern;

  buildGrid();
  updateHUD();
  startRound();
}

