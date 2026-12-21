'use strict';

const canvas = document.getElementById('glcanvas');
const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const startButton = document.getElementById('start-button');
const menuButton = document.getElementById('menu-button');
const pauseButton = document.getElementById('pause-button');
const soundButton = document.getElementById('sound-button');
const achievementsPanel = document.getElementById('achievements-panel');
const achievementsList = document.getElementById('achievements-list');
const toast = document.getElementById('toast');
const touchLeft = document.getElementById('touch-left');
const touchRight = document.getElementById('touch-right');
const touchJump = document.getElementById('touch-jump');
const hud = {
  distance: document.getElementById('distance-label'),
  score: document.getElementById('score-label'),
  coins: document.getElementById('coin-label'),
  health: document.getElementById('health-label'),
  best: document.getElementById('best-label')
};

const SAVE_KEY = 'sky-leap-run3d-save-v1';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const defaultProgress = {
  bestScore: 0,
  bestDistance: 0,
  bestCoins: 0,
  bestTime: 0,
  totalCoins: 0,
  runs: 0,
  muted: false,
  achievements: []
};

function loadRun3DProgress() {
  if (typeof localStorage === 'undefined') return { ...defaultProgress, achievements: [] };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...defaultProgress, achievements: [] };
    const parsed = JSON.parse(raw);
    return {
      ...defaultProgress,
      ...parsed,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : []
    };
  } catch {
    return { ...defaultProgress, achievements: [] };
  }
}

let progress = loadRun3DProgress();
let audioContext = null;
const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  || canvas.getContext('experimental-webgl');
let renderer = null;
if (gl && typeof createRun3DRenderer === 'function') {
  try {
    renderer = createRun3DRenderer(gl, canvas);
  } catch (error) {
    console.error(error);
    renderer = null;
  }
}

const achievements = [
  { id: 'first_run', name: 'Premier run', description: 'Terminer un run', check: stats => stats.runs >= 1 },
  { id: 'distance_100', name: '100 mètres', description: 'Atteindre 100 m', check: stats => stats.bestDistance >= 100 },
  { id: 'distance_500', name: '500 mètres', description: 'Atteindre 500 m', check: stats => stats.bestDistance >= 500 },
  { id: 'distance_1000', name: '1000 mètres', description: 'Atteindre 1000 m', check: stats => stats.bestDistance >= 1000 },
  { id: 'coins_10', name: 'Collectionneur', description: 'Collecter 10 pièces dans un run', check: stats => stats.bestCoins >= 10 },
  { id: 'coins_50', name: 'Collectionneur legend', description: 'Collecter 50 pièces au total', check: stats => stats.totalCoins >= 50 },
  { id: 'time_60', name: 'Endurance', description: 'Survivre 60 secondes', check: stats => stats.bestTime >= 60 },
  { id: 'score_5000', name: 'Score legend', description: 'Atteindre 5000 points', check: stats => stats.bestScore >= 5000 }
];

const run = {
  mode: 'menu',
  time: 0,
  scroll: 0,
  distance: 0,
  speed: 12,
  score: 0,
  coins: 0,
  lives: 3,
  player: { x: 0, y: 0, vy: 0, onGround: true, jumpsUsed: 0, tilt: 0 },
  obstacles: [],
  items: [],
  particles: [],
  spawnTimer: 0,
  itemTimer: 0,
  invulnerable: 0,
  shake: 0,
  toastTimer: 0,
  recorded: false
};
const keys = { left: false, right: false };
let jumpBuffer = 0;
let lastTime = 0;

function persistRun3DProgress() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {}
}

function playRun3DSound(name) {
  if (progress.muted) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const effects = {
    jump: { frequency: 420, end: 620, duration: 0.12, type: 'square' },
    doubleJump: { frequency: 620, end: 880, duration: 0.14, type: 'square' },
    coin: { frequency: 880, end: 1320, duration: 0.1, type: 'sine' },
    hit: { frequency: 160, end: 70, duration: 0.2, type: 'sawtooth' },
    achievement: { frequency: 660, end: 990, duration: 0.3, type: 'triangle' },
    click: { frequency: 320, end: 420, duration: 0.06, type: 'square' }
  };
  const effect = effects[name];
  if (!effect) return;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = effect.type;
  oscillator.frequency.setValueAtTime(effect.frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(effect.end, now + effect.duration);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + effect.duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + effect.duration);
}

function toggleRun3DSound() {
  progress.muted = !progress.muted;
  soundButton.textContent = progress.muted ? 'Son : OFF' : 'Son : ON';
  persistRun3DProgress();
  if (!progress.muted) playRun3DSound('click');
}

function updateRun3DHUD() {
  hud.distance.textContent = `${Math.floor(run.distance)} m`;
  hud.score.textContent = String(run.score);
  hud.coins.textContent = String(run.coins);
  hud.health.textContent = '♥'.repeat(run.lives) + '♡'.repeat(Math.max(0, 3 - run.lives));
  hud.best.textContent = `${Math.floor(Math.max(progress.bestDistance, run.distance))} m`;
}

function renderAchievements() {
  achievementsList.innerHTML = achievements.map(achievement => {
    const unlocked = progress.achievements.includes(achievement.id);
    return `<li class="${unlocked ? 'unlocked' : 'locked'}">${unlocked ? '✓' : '🔒'} ${achievement.name} — ${achievement.description}</li>`;
  }).join('');
}

function showRun3DToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  run.toastTimer = 2.5;
}

function setRun3DOverlay(kicker, title, text, primaryLabel, showMenuButton, showAchievements) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startButton.textContent = primaryLabel;
  menuButton.hidden = !showMenuButton;
  achievementsPanel.hidden = !showAchievements;
  overlay.classList.remove('hidden');
}

function hideRun3DOverlay() {
  overlay.classList.add('hidden');
}

function checkRun3DAchievements() {
  const current = run.recorded
    ? { distance: 0, coins: 0, time: 0, score: 0 }
    : { distance: run.distance, coins: run.coins, time: run.time, score: run.score };
  const stats = {
    runs: progress.runs,
    bestDistance: Math.max(progress.bestDistance, current.distance),
    bestCoins: Math.max(progress.bestCoins, current.coins),
    bestTime: Math.max(progress.bestTime, current.time),
    bestScore: Math.max(progress.bestScore, current.score),
    totalCoins: progress.totalCoins + current.coins
  };
  let changed = false;
  for (const achievement of achievements) {
    if (!progress.achievements.includes(achievement.id) && achievement.check(stats)) {
      progress.achievements.push(achievement.id);
      showRun3DToast(`Succès débloqué : ${achievement.name}`);
      playRun3DSound('achievement');
      changed = true;
    }
  }
  if (changed) {
    renderAchievements();
    persistRun3DProgress();
  }
}

function recordRun3DRun() {
  if (run.recorded) return;
  run.recorded = true;
  progress.runs += 1;
  progress.bestScore = Math.max(progress.bestScore, run.score);
  progress.bestDistance = Math.max(progress.bestDistance, run.distance);
  progress.bestCoins = Math.max(progress.bestCoins, run.coins);
  progress.bestTime = Math.max(progress.bestTime, run.time);
  progress.totalCoins += run.coins;
  checkRun3DAchievements();
  persistRun3DProgress();
  updateRun3DHUD();
}

function startRun3D() {
  run.mode = 'playing';
  run.time = 0;
  run.scroll = 0;
  run.distance = 0;
  run.speed = 12;
  run.score = 0;
  run.coins = 0;
  run.lives = 3;
  run.player = { x: 0, y: 0, vy: 0, onGround: true, jumpsUsed: 0, tilt: 0 };
  run.obstacles = [];
  run.items = [];
  run.particles = [];
  run.spawnTimer = 0.8;
  run.itemTimer = 0.4;
  run.invulnerable = 0;
  run.shake = 0;
  run.toastTimer = 0;
  run.recorded = false;
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  toast.hidden = true;
  pauseButton.disabled = false;
  pauseButton.textContent = 'Pause';
  hideRun3DOverlay();
  updateRun3DHUD();
  playRun3DSound('click');
}

function showRun3DMenu() {
  if ((run.mode === 'playing' || run.mode === 'paused') && !run.recorded) recordRun3DRun();
  run.mode = 'menu';
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  pauseButton.disabled = true;
  pauseButton.textContent = 'Pause';
  setRun3DOverlay(
    'Mode Run 3D',
    'Run 3D',
    `Distance record : ${Math.floor(progress.bestDistance)} m. Score record : ${progress.bestScore}.`,
    'Lancer le run',
    false,
    true
  );
  renderAchievements();
  updateRun3DHUD();
}

function handleRun3DPrimaryAction() {
  if (run.mode === 'menu') startRun3D();
  if (run.mode === 'paused') resumeRun3D();
  if (run.mode === 'gameOver') startRun3D();
}

function pauseRun3D() {
  if (run.mode !== 'playing') return;
  run.mode = 'paused';
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  pauseButton.textContent = 'Reprendre';
  setRun3DOverlay('Pause', 'Run en pause', 'Reprenez quand vous êtes prêt.', 'Reprendre', true, false);
}

function resumeRun3D() {
  if (run.mode !== 'paused') return;
  run.mode = 'playing';
  pauseButton.textContent = 'Pause';
  hideRun3DOverlay();
}

function toggleRun3DPause() {
  if (run.mode === 'playing') pauseRun3D();
  if (run.mode === 'paused') resumeRun3D();
}

function retryRun3D() {
  if (run.mode === 'playing' || run.mode === 'paused') recordRun3DRun();
  startRun3D();
}

function endRun3D() {
  if (run.mode !== 'playing') return;
  recordRun3DRun();
  run.mode = 'gameOver';
  pauseButton.disabled = true;
  playRun3DSound('hit');
  setRun3DOverlay(
    'Run terminé',
    'Game over',
    `Distance : ${Math.floor(run.distance)} m. Score : ${run.score}.`,
    'Rejouer',
    true,
    false
  );
}

function spawnRun3DParticles(x, y, z, color, count) {
  for (let index = 0; index < count; index += 1) {
    run.particles.push({
      x,
      y,
      z,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 4,
      vz: (Math.random() - 0.5) * 4,
      life: 0.8,
      maxLife: 0.8,
      size: 0.08 + Math.random() * 0.08,
      color
    });
  }
}

function updateRun3DParticles(dt) {
  for (const particle of run.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.z += particle.vz * dt;
    particle.vy -= 9 * dt;
    particle.life -= dt;
  }
  run.particles = run.particles.filter(particle => particle.life > 0);
}

function spawnRun3DObstacle() {
  const type = Math.random() < 0.3 ? 'drone' : 'barrier';
  const baseX = (Math.random() - 0.5) * 8;
  run.obstacles.push({
    type,
    x: baseX,
    baseX,
    z: -90,
    y: type === 'drone' ? 1.4 : 0,
    phase: Math.random() * Math.PI * 2
  });
}

function spawnRun3DItem() {
  run.items.push({
    x: (Math.random() - 0.5) * 8,
    y: 1 + Math.random() * 1.5,
    z: -90,
    phase: Math.random() * Math.PI * 2
  });
}

function hitsRun3DObstacle(obstacle) {
  const player = run.player;
  if (Math.abs(player.x - obstacle.x) > 0.85 || Math.abs(obstacle.z) > 1.4) return false;
  if (obstacle.type === 'barrier') return player.y < 1.0;
  return player.y < 2.0 && player.y + 1.8 > obstacle.y - 0.4;
}

function hitsRun3DItem(item) {
  const player = run.player;
  return Math.abs(player.x - item.x) < 0.75
    && Math.abs(item.z) < 1.2
    && Math.abs(item.y - (player.y + 1)) < 1.1;
}

function updateRun3D(dt) {
  if (run.toastTimer > 0) {
    run.toastTimer -= dt;
    if (run.toastTimer <= 0) toast.hidden = true;
  }
  if (run.mode === 'menu') {
    run.time += dt;
    run.scroll += 4 * dt;
    updateRun3DParticles(dt);
    return;
  }
  if (run.mode !== 'playing') return;

  run.time += dt;
  run.speed = 12 + Math.min(20, run.time * 0.4);
  run.distance += run.speed * dt;
  run.scroll += run.speed * dt;
  run.score = Math.floor(run.distance * 10) + run.coins * 100;
  run.invulnerable = Math.max(0, run.invulnerable - dt);
  run.shake = Math.max(0, run.shake - dt * 2);
  jumpBuffer = Math.max(0, jumpBuffer - dt);

  const direction = Number(keys.right) - Number(keys.left);
  run.player.x = clamp(run.player.x + direction * 8 * dt, -5, 5);
  run.player.tilt = direction * 0.15;

  if (jumpBuffer > 0) {
    if (run.player.onGround) {
      run.player.vy = 7.5;
      run.player.onGround = false;
      run.player.jumpsUsed = 1;
      jumpBuffer = 0;
      spawnRun3DParticles(run.player.x, 0.1, 0, [0.4, 0.9, 1.0], 6);
      playRun3DSound('jump');
    } else if (run.player.jumpsUsed < 2) {
      run.player.vy = 6.5;
      run.player.jumpsUsed = 2;
      jumpBuffer = 0;
      spawnRun3DParticles(run.player.x, run.player.y + 0.8, 0, [0.75, 0.5, 1.0], 8);
      playRun3DSound('doubleJump');
    } else {
      jumpBuffer = 0;
    }
  }

  run.player.vy -= 18 * dt;
  run.player.y += run.player.vy * dt;
  if (run.player.y <= 0) {
    run.player.y = 0;
    run.player.vy = 0;
    run.player.onGround = true;
    run.player.jumpsUsed = 0;
  } else {
    run.player.onGround = false;
  }

  run.spawnTimer -= dt;
  if (run.spawnTimer <= 0) {
    spawnRun3DObstacle();
    run.spawnTimer = Math.max(0.45, 1.1 - run.time * 0.008) + Math.random() * 0.4;
  }
  run.itemTimer -= dt;
  if (run.itemTimer <= 0) {
    spawnRun3DItem();
    run.itemTimer = 0.45 + Math.random() * 0.5;
  }

  for (let index = run.obstacles.length - 1; index >= 0; index -= 1) {
    const obstacle = run.obstacles[index];
    obstacle.z += run.speed * dt;
    if (obstacle.type === 'drone') {
      obstacle.x = obstacle.baseX + Math.sin(run.time * 2 + obstacle.phase) * 1.5;
    }
    if (obstacle.z > 10) {
      run.obstacles.splice(index, 1);
      continue;
    }
    if (run.invulnerable <= 0 && hitsRun3DObstacle(obstacle)) {
      run.obstacles.splice(index, 1);
      run.lives -= 1;
      run.invulnerable = 1.5;
      run.shake = 0.6;
      spawnRun3DParticles(obstacle.x, 0.8, obstacle.z, [0.9, 0.2, 0.25], 10);
      playRun3DSound('hit');
      if (run.lives <= 0) {
        endRun3D();
        return;
      }
      showRun3DToast(`Vie perdue — ${run.lives} restante${run.lives > 1 ? 's' : ''}`);
    }
  }

  for (let index = run.items.length - 1; index >= 0; index -= 1) {
    const item = run.items[index];
    item.z += run.speed * dt;
    if (hitsRun3DItem(item)) {
      run.coins += 1;
      run.score += 100;
      spawnRun3DParticles(item.x, item.y, item.z, [1.0, 0.65, 0.1], 8);
      playRun3DSound('coin');
      run.items.splice(index, 1);
      continue;
    }
    if (item.z > 10) run.items.splice(index, 1);
  }

  updateRun3DParticles(dt);
  checkRun3DAchievements();
  updateRun3DHUD();
}

function bindRun3DHold(button, key) {
  const release = () => {
    keys[key] = false;
  };
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    keys[key] = true;
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
}

window.addEventListener('keydown', event => {
  const controlledKeys = [
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'Space',
    'KeyA',
    'KeyD',
    'KeyW',
    'KeyP',
    'Escape',
    'KeyR',
    'KeyM'
  ];
  if (controlledKeys.includes(event.code)) event.preventDefault();
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') keys.left = true;
  if (event.code === 'ArrowRight' || event.code === 'KeyD') keys.right = true;
  if ((event.code === 'Space' || event.code === 'KeyW' || event.code === 'ArrowUp') && !event.repeat) {
    if (run.mode === 'playing') jumpBuffer = 0.18;
    else startButton.click();
  }
  if ((event.code === 'KeyP' || event.code === 'Escape') && !event.repeat) toggleRun3DPause();
  if (event.code === 'KeyR' && !event.repeat) retryRun3D();
  if (event.code === 'KeyM' && !event.repeat) toggleRun3DSound();
});

window.addEventListener('keyup', event => {
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') keys.left = false;
  if (event.code === 'ArrowRight' || event.code === 'KeyD') keys.right = false;
});

window.addEventListener('blur', () => {
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  if (run.mode === 'playing') pauseRun3D();
});

startButton.addEventListener('click', handleRun3DPrimaryAction);
menuButton.addEventListener('click', showRun3DMenu);
pauseButton.addEventListener('click', toggleRun3DPause);
soundButton.addEventListener('click', toggleRun3DSound);
bindRun3DHold(touchLeft, 'left');
bindRun3DHold(touchRight, 'right');
touchJump.addEventListener('pointerdown', event => {
  event.preventDefault();
  if (run.mode === 'playing') jumpBuffer = 0.18;
  else startButton.click();
});

function frame(timestamp) {
  const dt = Math.min(Math.max((timestamp - lastTime) / 1000, 0), 0.05);
  lastTime = timestamp;
  updateRun3D(dt);
  if (renderer) {
    renderer.render({
      mode: run.mode,
      time: run.time,
      scroll: run.scroll,
      player: run.player,
      obstacles: run.obstacles,
      items: run.items,
      particles: run.particles,
      shake: run.shake
    });
  }
  requestAnimationFrame(frame);
}

soundButton.textContent = progress.muted ? 'Son : OFF' : 'Son : ON';
showRun3DMenu();
if (!renderer) {
  startButton.disabled = true;
  overlayText.textContent = 'WebGL est requis pour lancer le mode Run 3D.';
}
lastTime = performance.now();
requestAnimationFrame(frame);
