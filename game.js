'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const startButton = document.getElementById('start-button');
const menuButton = document.getElementById('menu-button');
const pauseButton = document.getElementById('pause-button');
const soundButton = document.getElementById('sound-button');
const levelSelect = document.getElementById('level-select');
const levelButtons = [0, 1, 2].map(index => document.getElementById(`level-button-${index}`));
const touchLeft = document.getElementById('touch-left');
const touchRight = document.getElementById('touch-right');
const touchJump = document.getElementById('touch-jump');
const hud = {
  level: document.getElementById('level-label'),
  health: document.getElementById('health-label'),
  coins: document.getElementById('coin-label'),
  score: document.getElementById('score-label'),
  timer: document.getElementById('timer-label')
};

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GRAVITY = 0.78;
const MAX_FALL = 18;
const MOVE_SPEED = 4.8;
const JUMP_SPEED = -14.5;
const DOUBLE_JUMP_SPEED = -12.5;
const SAVE_KEY = 'sky-leap-neon-save-v1';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const ground = (x, width) => ({ x, y: 480, width, height: 60 });
const ledge = (x, y, width) => ({ x, y, width, height: 20 });
const coin = (x, y) => ({ x, y });
const spike = (x, y, width) => ({ x, y, width, height: 20 });
const checkpoint = x => ({ x, y: 420, spawnX: x, spawnY: 434, width: 24, height: 60 });
const powerUp = (x, y, type) => ({ x, y, type });
const mover = (x, y, rangeX, rangeY, speed, phase = 0) => ({
  x,
  y,
  width: 110,
  height: 16,
  baseX: x,
  baseY: y,
  rangeX,
  rangeY,
  speed,
  phase
});
const enemy = (x, y, minX, maxX, speed = 1.2, fly = false) => ({
  x,
  y,
  width: 34,
  height: 30,
  minX,
  maxX,
  speed,
  dir: 1,
  alive: true,
  fly,
  baseY: y,
  amplitude: fly ? 35 : 0,
  phase: x / 100
});

const levels = [
  {
    name: 'Néon bleu',
    width: 2200,
    time: 120,
    spawn: { x: 40, y: 434 },
    theme: { skyTop: '#082f49', skyBottom: '#0e7490', platform: '#155e75', accent: '#22d3ee', mountain: '#164e63' },
    platforms: [
      ground(0, 700),
      ground(820, 600),
      ground(1540, 660),
      ledge(180, 390, 160),
      ledge(420, 320, 150),
      ledge(650, 400, 120),
      ledge(900, 380, 170),
      ledge(1150, 300, 160),
      ledge(1370, 390, 130),
      ledge(1650, 370, 180),
      ledge(1900, 290, 170)
    ],
    movingPlatforms: [],
    coins: [
      coin(100, 440),
      coin(250, 340),
      coin(480, 270),
      coin(700, 350),
      coin(880, 440),
      coin(980, 330),
      coin(1220, 250),
      coin(1450, 440),
      coin(1700, 320),
      coin(1950, 240),
      coin(2070, 440)
    ],
    enemies: [
      enemy(500, 450, 450, 650, 1.1),
      enemy(1000, 350, 920, 1050, 1.3),
      enemy(1750, 340, 1660, 1800, 1.2)
    ],
    spikes: [spike(580, 460, 60), spike(1280, 460, 70), spike(1850, 460, 60)],
    checkpoints: [checkpoint(900), checkpoint(1600)],
    powerups: [powerUp(450, 270, 'shield'), powerUp(1200, 250, 'time'), powerUp(1700, 320, 'heart')],
    goal: { x: 2110, y: 410, width: 44, height: 70 }
  },
  {
    name: 'Violet',
    width: 2400,
    time: 135,
    spawn: { x: 40, y: 434 },
    theme: { skyTop: '#2e1065', skyBottom: '#6d28d9', platform: '#4c1d95', accent: '#c084fc', mountain: '#3b0764' },
    platforms: [
      ground(0, 500),
      ground(650, 450),
      ground(1250, 500),
      ground(1900, 500),
      ledge(150, 380, 140),
      ledge(350, 300, 140),
      ledge(560, 390, 120),
      ledge(800, 350, 160),
      ledge(1050, 270, 150),
      ledge(1300, 370, 150),
      ledge(1550, 290, 160),
      ledge(1800, 380, 120),
      ledge(2000, 300, 160),
      ledge(2200, 390, 140)
    ],
    movingPlatforms: [
      mover(500, 420, 90, 0, 1.4),
      mover(1100, 400, 0, 70, 1.1, 1),
      mover(1750, 410, 100, 0, 1.6, 2)
    ],
    coins: [
      coin(100, 440),
      coin(200, 330),
      coin(400, 250),
      coin(600, 340),
      coin(850, 300),
      coin(1100, 220),
      coin(1350, 320),
      coin(1600, 240),
      coin(1850, 330),
      coin(2050, 250),
      coin(2250, 340),
      coin(2350, 440)
    ],
    enemies: [
      enemy(300, 450, 250, 450, 1.3),
      enemy(850, 320, 810, 940, 1.4),
      enemy(1450, 220, 1350, 1650, 1.5, true),
      enemy(1600, 260, 1560, 1680, 1.2),
      enemy(2100, 450, 2000, 2250, 1.5)
    ],
    spikes: [spike(300, 460, 70), spike(950, 460, 80), spike(1450, 460, 70), spike(2050, 460, 80)],
    checkpoints: [checkpoint(700), checkpoint(1300), checkpoint(1950)],
    powerups: [powerUp(400, 250, 'shield'), powerUp(1100, 220, 'time'), powerUp(1600, 240, 'heart')],
    goal: { x: 2320, y: 410, width: 44, height: 70 }
  },
  {
    name: 'Braise',
    width: 2600,
    time: 150,
    spawn: { x: 40, y: 434 },
    theme: { skyTop: '#450a0a', skyBottom: '#9a3412', platform: '#7c2d12', accent: '#fb923c', mountain: '#431407' },
    platforms: [
      ground(0, 400),
      ground(560, 350),
      ground(1070, 330),
      ground(1550, 350),
      ground(2050, 550),
      ledge(120, 370, 140),
      ledge(320, 290, 130),
      ledge(500, 380, 100),
      ledge(700, 320, 150),
      ledge(930, 240, 140),
      ledge(1150, 350, 140),
      ledge(1370, 270, 140),
      ledge(1600, 360, 150),
      ledge(1830, 280, 140),
      ledge(2100, 360, 150),
      ledge(2350, 280, 150)
    ],
    movingPlatforms: [
      mover(400, 410, 100, 0, 1.8),
      mover(910, 400, 0, 80, 1.3, 1),
      mover(1400, 410, 100, 0, 1.9, 2),
      mover(1900, 400, 0, 80, 1.5, 3)
    ],
    coins: [
      coin(90, 440),
      coin(180, 320),
      coin(370, 240),
      coin(550, 330),
      coin(760, 270),
      coin(980, 190),
      coin(1200, 300),
      coin(1420, 220),
      coin(1650, 310),
      coin(1880, 230),
      coin(2150, 310),
      coin(2400, 230),
      coin(2530, 440)
    ],
    enemies: [
      enemy(250, 450, 200, 360, 1.5),
      enemy(740, 290, 710, 830, 1.6),
      enemy(1000, 180, 930, 1050, 1.7, true),
      enemy(1200, 320, 1160, 1270, 1.4),
      enemy(1650, 330, 1610, 1730, 1.5),
      enemy(1950, 200, 1850, 2050, 1.8, true),
      enemy(2200, 330, 2110, 2240, 1.6),
      enemy(2400, 450, 2300, 2500, 1.7)
    ],
    spikes: [spike(280, 460, 70), spike(700, 460, 80), spike(1200, 460, 80), spike(1700, 460, 80), spike(2200, 460, 90)],
    checkpoints: [checkpoint(600), checkpoint(1100), checkpoint(1600), checkpoint(2100)],
    powerups: [powerUp(370, 240, 'shield'), powerUp(980, 190, 'time'), powerUp(1650, 310, 'heart'), powerUp(2400, 230, 'shield')],
    goal: { x: 2500, y: 410, width: 44, height: 70 }
  }
];

function createLevel(index) {
  const data = JSON.parse(JSON.stringify(levels[index]));
  data.coins = data.coins.map((item, id) => ({ ...item, id, collected: false, radius: 10 }));
  data.enemies = data.enemies.map(item => ({ ...item, alive: true, dir: 1, phase: item.x / 100 }));
  data.checkpoints = data.checkpoints.map(item => ({ ...item, active: false }));
  data.powerups = data.powerups.map(item => ({ ...item, collected: false }));
  data.movingPlatforms = data.movingPlatforms.map(item => ({
    ...item,
    x: item.baseX + Math.sin(item.phase) * item.rangeX,
    y: item.baseY + Math.sin(item.phase) * item.rangeY
  }));
  return data;
}

function loadProgress() {
  const fallback = { unlocked: 0, bestScore: 0, muted: false };
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

let progress = loadProgress();
let audioContext = null;
const game = {
  mode: 'menu',
  levelIndex: 0,
  score: 0,
  levelStartScore: 0,
  health: 3,
  levelCoins: 0,
  timeLeft: 0,
  cameraX: 0,
  shake: 0,
  message: '',
  messageTimer: 0,
  respawn: { x: 40, y: 434 },
  lastTimestamp: 0
};
let level = createLevel(0);
let player = createPlayer(level.spawn.x, level.spawn.y);
let particles = [];
let floatTexts = [];
const keys = { left: false, right: false };
let jumpBuffer = 0;
const stars = Array.from({ length: 70 }, (_, index) => ({
  x: (index * 137) % WIDTH,
  y: 20 + (index * 71) % 280,
  size: 1 + index % 3,
  phase: index * 0.7
}));

function createPlayer(x, y) {
  return {
    x,
    y,
    width: 34,
    height: 46,
    vy: 0,
    onGround: false,
    jumpsUsed: 0,
    coyote: 0,
    invulnerable: 0,
    shield: false,
    groundPlatform: null,
    facing: 1
  };
}

function overlaps(a, b) {
  return a.x < b.x + b.width
    && a.x + a.width > b.x
    && a.y < b.y + b.height
    && a.y + a.height > b.y;
}

function persistProgress() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {}
}

function playSound(name) {
  if (progress.muted) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const effects = {
    jump: { frequency: 420, end: 620, duration: 0.12, type: 'square' },
    doubleJump: { frequency: 620, end: 880, duration: 0.14, type: 'square' },
    coin: { frequency: 880, end: 1320, duration: 0.1, type: 'sine' },
    hit: { frequency: 160, end: 70, duration: 0.2, type: 'sawtooth' },
    checkpoint: { frequency: 520, end: 780, duration: 0.18, type: 'triangle' },
    power: { frequency: 740, end: 1100, duration: 0.16, type: 'sine' },
    win: { frequency: 660, end: 990, duration: 0.35, type: 'triangle' },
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

function toggleSound() {
  progress.muted = !progress.muted;
  soundButton.textContent = progress.muted ? 'Son : OFF' : 'Son : ON';
  persistProgress();
  if (!progress.muted) playSound('click');
}

function updateHUD() {
  hud.level.textContent = `${game.levelIndex + 1} / ${levels.length}`;
  hud.health.textContent = '♥'.repeat(game.health) + '♡'.repeat(Math.max(0, 3 - game.health));
  hud.coins.textContent = `${game.levelCoins} / ${level ? level.coins.length : 0}`;
  hud.score.textContent = String(game.score);
  hud.timer.textContent = String(Math.max(0, Math.ceil(game.timeLeft)));
}

function updateLevelButtons() {
  levelButtons.forEach((button, index) => {
    const locked = index > progress.unlocked;
    button.disabled = locked;
    button.textContent = `Niveau ${index + 1}${locked ? ' 🔒' : ''}`;
  });
}

function setOverlay(kicker, title, text, primaryLabel, showMenuButton, showLevels) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startButton.textContent = primaryLabel;
  menuButton.hidden = !showMenuButton;
  levelSelect.hidden = !showLevels;
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function showMenu() {
  game.mode = 'menu';
  game.messageTimer = 0;
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  pauseButton.disabled = true;
  pauseButton.textContent = 'Pause';
  setOverlay(
    'Aventure néon',
    'Sky Leap Néon',
    `Trois niveaux, des ennemis, des power-ups et un record à battre. Record : ${progress.bestScore}.`,
    'Nouvelle aventure',
    false,
    true
  );
  updateLevelButtons();
}

function startLevel(index, score = 0) {
  if (index < 0 || index >= levels.length || index > progress.unlocked) return;
  game.levelIndex = index;
  game.score = score;
  game.levelStartScore = score;
  game.health = 3;
  game.levelCoins = 0;
  game.timeLeft = levels[index].time;
  game.cameraX = 0;
  game.shake = 0;
  game.message = '';
  game.messageTimer = 0;
  level = createLevel(index);
  player = createPlayer(level.spawn.x, level.spawn.y);
  game.respawn = { x: level.spawn.x, y: level.spawn.y };
  particles = [];
  floatTexts = [];
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  game.mode = 'playing';
  pauseButton.disabled = false;
  pauseButton.textContent = 'Pause';
  hideOverlay();
  updateHUD();
  playSound('click');
}

function handlePrimaryAction() {
  if (game.mode === 'menu') startLevel(0, 0);
  if (game.mode === 'paused') resumeGame();
  if (game.mode === 'levelComplete') startLevel(game.levelIndex + 1, game.score);
  if (game.mode === 'gameOver') startLevel(game.levelIndex, game.levelStartScore);
  if (game.mode === 'victory') startLevel(0, 0);
}

function pauseGame() {
  if (game.mode !== 'playing') return;
  game.mode = 'paused';
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  pauseButton.textContent = 'Reprendre';
  setOverlay('Pause', 'Jeu en pause', 'Reprenez quand vous êtes prêt.', 'Reprendre', true, false);
}

function resumeGame() {
  if (game.mode !== 'paused') return;
  game.mode = 'playing';
  pauseButton.textContent = 'Pause';
  hideOverlay();
}

function togglePause() {
  if (game.mode === 'playing') pauseGame();
  if (game.mode === 'paused') resumeGame();
}

function retryLevel() {
  if (game.mode === 'menu' || game.mode === 'victory') {
    startLevel(0, 0);
    return;
  }
  startLevel(game.levelIndex, game.levelStartScore);
}

function showMessage(text) {
  game.message = text;
  game.messageTimer = 120;
}

function spawnParticles(x, y, color, count = 8) {
  for (let index = 0; index < count; index += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 2,
      life: 30,
      maxLife: 30,
      size: 3 + Math.random() * 4,
      color
    });
  }
}

function addFloatText(x, y, text, color = '#f8fafc') {
  floatTexts.push({ x, y, text, color, life: 60, maxLife: 60 });
}

function respawnPlayer() {
  player.x = game.respawn.x;
  player.y = game.respawn.y;
  player.vy = 0;
  player.onGround = false;
  player.jumpsUsed = 0;
  player.coyote = 0;
  player.groundPlatform = null;
  player.invulnerable = Math.max(player.invulnerable, 90);
  game.cameraX = clamp(game.respawn.x - WIDTH * 0.38, 0, Math.max(0, level.width - WIDTH));
}

function damagePlayer(source) {
  if (game.mode !== 'playing' || player.invulnerable > 0) return;
  if (player.shield) {
    player.shield = false;
    player.invulnerable = 60;
    game.shake = 8;
    playSound('hit');
    showMessage('Bouclier absorbé le choc');
    return;
  }
  game.health -= 1;
  player.invulnerable = 90;
  game.shake = 14;
  spawnParticles(player.x + player.width / 2, player.y + player.height / 2, '#fb7185', 12);
  playSound('hit');
  if (game.health <= 0) {
    endGame();
    return;
  }
  if (source === 'fall' || source === 'spike') {
    respawnPlayer();
  } else {
    player.vy = -8;
    player.x = clamp(player.x + (player.facing > 0 ? -40 : 40), 0, level.width - player.width);
  }
  showMessage(`Vie perdue — ${game.health} restante${game.health > 1 ? 's' : ''}`);
  updateHUD();
}

function collectCoin(item) {
  if (item.collected) return;
  item.collected = true;
  game.levelCoins += 1;
  game.score += 100;
  spawnParticles(item.x, item.y, '#fbbf24', 8);
  addFloatText(item.x, item.y - 16, '+100', '#fde68a');
  playSound('coin');
  updateHUD();
}

function activateCheckpoint(point) {
  if (point.active) return;
  level.checkpoints.forEach(item => {
    item.active = false;
  });
  point.active = true;
  game.respawn = { x: point.spawnX, y: point.spawnY };
  game.score += 50;
  spawnParticles(point.x + 12, point.y + 20, '#4ade80', 10);
  addFloatText(point.x + 12, point.y, 'Checkpoint', '#86efac');
  showMessage('Checkpoint activé');
  playSound('checkpoint');
  updateHUD();
}

function collectPowerUp(item) {
  if (item.collected) return;
  item.collected = true;
  game.score += 50;
  if (item.type === 'shield') {
    player.shield = true;
    showMessage('Bouclier activé');
  }
  if (item.type === 'time') {
    game.timeLeft += 15;
    showMessage('+15 secondes');
  }
  if (item.type === 'heart') {
    game.health = Math.min(3, game.health + 1);
    showMessage('Vie restaurée');
  }
  const colors = { shield: '#67e8f9', time: '#c084fc', heart: '#fb7185' };
  spawnParticles(item.x, item.y, colors[item.type], 10);
  addFloatText(item.x, item.y - 16, '+50', colors[item.type]);
  playSound('power');
  updateHUD();
}

function completeLevel() {
  if (game.mode !== 'playing') return;
  const timeBonus = Math.ceil(game.timeLeft) * 10;
  const healthBonus = game.health * 250;
  const coinBonus = game.levelCoins === level.coins.length ? 500 : 0;
  const bonus = timeBonus + healthBonus + coinBonus;
  game.score += bonus;
  progress.bestScore = Math.max(progress.bestScore, game.score);
  progress.unlocked = Math.max(progress.unlocked, Math.min(game.levelIndex + 1, levels.length - 1));
  persistProgress();
  playSound('win');
  spawnParticles(level.goal.x + level.goal.width / 2, level.goal.y + level.goal.height / 2, level.theme.accent, 24);
  keys.left = false;
  keys.right = false;
  pauseButton.disabled = true;
  if (game.levelIndex === levels.length - 1) {
    game.mode = 'victory';
    setOverlay('Victoire', 'Aventure terminée !', `Score final : ${game.score}. Record : ${progress.bestScore}.`, 'Rejouer', true, false);
  } else {
    game.mode = 'levelComplete';
    setOverlay(
      'Niveau terminé',
      `Niveau ${game.levelIndex + 1} terminé !`,
      `Bonus : ${bonus} points. Score : ${game.score}.`,
      `Niveau ${game.levelIndex + 2}`,
      true,
      false
    );
  }
}

function endGame() {
  game.mode = 'gameOver';
  progress.bestScore = Math.max(progress.bestScore, game.score);
  persistProgress();
  keys.left = false;
  keys.right = false;
  pauseButton.disabled = true;
  playSound('hit');
  setOverlay('Game over', 'Partie terminée', `Score : ${game.score}. Record : ${progress.bestScore}.`, 'Réessayer', true, false);
}

function updateMovingPlatforms(step) {
  for (const platform of level.movingPlatforms) {
    const oldX = platform.x;
    const oldY = platform.y;
    platform.phase += platform.speed * step / 60;
    platform.x = platform.baseX + Math.sin(platform.phase) * platform.rangeX;
    platform.y = platform.baseY + Math.sin(platform.phase) * platform.rangeY;
    if (player.groundPlatform === platform) {
      player.x += platform.x - oldX;
      player.y += platform.y - oldY;
    }
  }
}

function updateEnemies(step) {
  for (const foe of level.enemies) {
    if (!foe.alive) continue;
    foe.x += foe.dir * foe.speed * step;
    if (foe.x < foe.minX) {
      foe.x = foe.minX;
      foe.dir = 1;
    }
    if (foe.x + foe.width > foe.maxX) {
      foe.x = foe.maxX - foe.width;
      foe.dir = -1;
    }
    if (foe.fly) {
      foe.phase += foe.speed * step / 60;
      foe.y = foe.baseY + Math.sin(foe.phase) * foe.amplitude;
    }
  }
}

function updateParticles(step) {
  for (const particle of particles) {
    particle.x += particle.vx * step;
    particle.y += particle.vy * step;
    particle.vy += 0.15 * step;
    particle.life -= step;
  }
  particles = particles.filter(particle => particle.life > 0);
  for (const text of floatTexts) {
    text.y -= 0.6 * step;
    text.life -= step;
  }
  floatTexts = floatTexts.filter(text => text.life > 0);
}

function update(step) {
  if (game.mode !== 'playing') return;
  game.timeLeft -= step / 60;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    endGame();
    return;
  }
  game.messageTimer = Math.max(0, game.messageTimer - step);
  game.shake = Math.max(0, game.shake - 0.6 * step);
  jumpBuffer = Math.max(0, jumpBuffer - step);
  if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - step);

  updateMovingPlatforms(step);
  updateEnemies(step);

  const direction = Number(keys.right) - Number(keys.left);
  if (direction !== 0) player.facing = direction;
  player.x = clamp(player.x + direction * MOVE_SPEED * step, 0, level.width - player.width);

  if (jumpBuffer > 0) {
    if (player.onGround || player.coyote > 0) {
      player.vy = JUMP_SPEED;
      player.onGround = false;
      player.groundPlatform = null;
      player.jumpsUsed = 1;
      player.coyote = 0;
      jumpBuffer = 0;
      spawnParticles(player.x + player.width / 2, player.y + player.height, '#67e8f9', 6);
      playSound('jump');
    } else if (player.jumpsUsed < 2) {
      player.vy = DOUBLE_JUMP_SPEED;
      player.jumpsUsed = 2;
      jumpBuffer = 0;
      spawnParticles(player.x + player.width / 2, player.y + player.height / 2, '#c084fc', 8);
      playSound('doubleJump');
    } else {
      jumpBuffer = 0;
    }
  }

  const wasOnGround = player.onGround;
  const previousBottom = player.y + player.height;
  player.vy = Math.min(player.vy + GRAVITY * step, MAX_FALL);
  player.y += player.vy * step;
  player.onGround = false;
  player.groundPlatform = null;

  if (player.vy >= 0) {
    for (const platform of [...level.platforms, ...level.movingPlatforms]) {
      const horizontal = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      const newBottom = player.y + player.height;
      if (horizontal && previousBottom <= platform.y + 6 && newBottom >= platform.y) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.onGround = true;
        player.groundPlatform = platform;
        player.jumpsUsed = 0;
        player.coyote = 0;
        break;
      }
    }
  }

  if (wasOnGround && !player.onGround && player.vy >= 0 && player.jumpsUsed === 0) {
    player.coyote = 6;
  }
  if (!player.onGround) {
    if (player.coyote > 0) player.coyote = Math.max(0, player.coyote - step);
    if (player.coyote <= 0 && player.jumpsUsed === 0 && player.vy >= 0) player.jumpsUsed = 1;
  } else {
    player.coyote = 0;
    player.jumpsUsed = 0;
  }

  if (player.y > HEIGHT + 120) {
    damagePlayer('fall');
    return;
  }

  for (const item of level.coins) {
    if (item.collected) continue;
    const nearestX = clamp(item.x, player.x, player.x + player.width);
    const nearestY = clamp(item.y, player.y, player.y + player.height);
    const dx = item.x - nearestX;
    const dy = item.y - nearestY;
    if (dx * dx + dy * dy <= item.radius * item.radius) collectCoin(item);
  }

  for (const item of level.powerups) {
    if (item.collected) continue;
    const box = { x: item.x - 14, y: item.y - 14, width: 28, height: 28 };
    if (overlaps(player, box)) collectPowerUp(item);
  }

  for (const point of level.checkpoints) {
    if (!point.active && overlaps(player, point)) activateCheckpoint(point);
  }

  for (const foe of level.enemies) {
    if (!foe.alive || !overlaps(player, foe)) continue;
    if (player.vy >= 0 && previousBottom <= foe.y + 14) {
      foe.alive = false;
      player.vy = -10;
      player.y = foe.y - player.height;
      player.jumpsUsed = 1;
      game.score += 150;
      spawnParticles(foe.x + foe.width / 2, foe.y + foe.height / 2, '#fb7185', 12);
      addFloatText(foe.x + foe.width / 2, foe.y, '+150', '#fda4af');
      playSound('hit');
      updateHUD();
    } else {
      damagePlayer('enemy');
      if (game.mode !== 'playing') return;
    }
  }

  for (const hazard of level.spikes) {
    if (overlaps(player, hazard)) {
      damagePlayer('spike');
      return;
    }
  }

  if (overlaps(player, level.goal)) {
    completeLevel();
    return;
  }

  updateParticles(step);
  const target = clamp(player.x - WIDTH * 0.38, 0, Math.max(0, level.width - WIDTH));
  game.cameraX += (target - game.cameraX) * Math.min(1, 0.12 * step);
  updateHUD();
}

function drawBackground() {
  const theme = level.theme;
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, theme.skyTop);
  gradient.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  for (const star of stars) {
    const x = (star.x - game.cameraX * 0.08 + WIDTH * 2) % WIDTH;
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(performance.now() / 500 + star.phase);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  const offset = (game.cameraX * 0.12) % 480;
  ctx.fillStyle = theme.mountain;
  for (let x = -offset - 480; x < WIDTH + 480; x += 480) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x + 240, 180);
    ctx.lineTo(x + 480, 480);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPlatforms() {
  for (const platform of [...level.platforms, ...level.movingPlatforms]) {
    const moving = platform.baseX !== undefined;
    ctx.fillStyle = moving ? level.theme.accent : level.theme.platform;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = moving ? '#f8fafc' : level.theme.accent;
    ctx.fillRect(platform.x, platform.y, platform.width, 5);
  }
}

function drawSpikes() {
  ctx.fillStyle = '#fb7185';
  for (const hazard of level.spikes) {
    for (let x = hazard.x; x < hazard.x + hazard.width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, hazard.y + hazard.height);
      ctx.lineTo(x + 10, hazard.y);
      ctx.lineTo(x + 20, hazard.y + hazard.height);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawCheckpoints() {
  for (const point of level.checkpoints) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(point.x, point.y, 4, 60);
    ctx.fillStyle = point.active ? '#4ade80' : '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(point.x + 4, point.y);
    ctx.lineTo(point.x + 34, point.y + 12);
    ctx.lineTo(point.x + 4, point.y + 24);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGoal() {
  const goal = level.goal;
  const pulse = 36 + Math.sin(performance.now() / 250) * 5;
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = level.theme.accent;
  ctx.beginPath();
  ctx.arc(goal.x + goal.width / 2, goal.y + goal.height / 2, pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(goal.x + 8, goal.y + 8, goal.width - 16, goal.height - 8);
  ctx.strokeStyle = level.theme.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(goal.x + 8, goal.y + 8, goal.width - 16, goal.height - 8);
}

function drawCoins() {
  for (const item of level.coins) {
    if (item.collected) continue;
    const pulse = 1 + Math.sin(performance.now() / 180 + item.id) * 0.08;
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(-3, -3, item.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPowerups() {
  const colors = { shield: '#67e8f9', time: '#c084fc', heart: '#fb7185' };
  const letters = { shield: 'S', time: 'T', heart: '+' };
  for (const item of level.powerups) {
    if (item.collected) continue;
    ctx.fillStyle = colors[item.type];
    ctx.fillRect(item.x - 14, item.y - 14, 28, 28);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letters[item.type], item.x, item.y);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }
}

function drawEnemies() {
  for (const foe of level.enemies) {
    if (!foe.alive) continue;
    ctx.fillStyle = foe.fly ? '#c084fc' : '#fb7185';
    ctx.fillRect(foe.x, foe.y, foe.width, foe.height);
    if (foe.fly) {
      ctx.fillStyle = '#e9d5ff';
      ctx.fillRect(foe.x - 8, foe.y + 6, 8, 12);
      ctx.fillRect(foe.x + foe.width, foe.y + 6, 8, 12);
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(foe.x + 7, foe.y + 8, 5, 5);
    ctx.fillRect(foe.x + foe.width - 12, foe.y + 8, 5, 5);
  }
}

function drawPlayer() {
  if (player.invulnerable > 0 && Math.floor(player.invulnerable / 6) % 2 === 0) return;
  const { x, y, width, height } = player;
  if (player.shield) {
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 3, y + 16, width - 6, height - 16);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x + 5, y, width - 10, 22);
  ctx.fillStyle = '#082f49';
  const eyeOffset = player.facing > 0 ? 2 : -2;
  ctx.fillRect(x + 11 + eyeOffset, y + 8, 4, 5);
  ctx.fillRect(x + width - 15 + eyeOffset, y + 8, 4, 5);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 5, y + height - 6, 10, 6);
  ctx.fillRect(x + width - 15, y + height - 6, 10, 6);
}

function drawParticles() {
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
}

function drawFloatTexts() {
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const text of floatTexts) {
    ctx.globalAlpha = Math.max(0, text.life / text.maxLife);
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
}

function drawMessage() {
  if (game.messageTimer <= 0 || game.mode !== 'playing') return;
  ctx.font = '700 22px system-ui, sans-serif';
  const textWidth = ctx.measureText(game.message).width;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.fillRect(WIDTH / 2 - textWidth / 2 - 18, 24, textWidth + 36, 48);
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.message, WIDTH / 2, 48);
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function draw() {
  drawBackground();
  const shakeX = game.shake > 0 ? Math.sin(performance.now() / 30) * game.shake : 0;
  const shakeY = game.shake > 0 ? Math.cos(performance.now() / 35) * game.shake : 0;
  ctx.save();
  ctx.translate(-game.cameraX + shakeX, shakeY);
  drawPlatforms();
  drawSpikes();
  drawCheckpoints();
  drawGoal();
  drawCoins();
  drawPowerups();
  drawEnemies();
  drawPlayer();
  drawParticles();
  drawFloatTexts();
  ctx.restore();
  drawMessage();
}

function frame(timestamp) {
  const step = Math.min(Math.max((timestamp - game.lastTimestamp) / (1000 / 60), 0), 2);
  game.lastTimestamp = timestamp;
  if (game.mode === 'playing') update(step);
  draw();
  requestAnimationFrame(frame);
}

function bindHold(button, key) {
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
    if (game.mode === 'playing') jumpBuffer = 8;
    else startButton.click();
  }
  if ((event.code === 'KeyP' || event.code === 'Escape') && !event.repeat) togglePause();
  if (event.code === 'KeyR' && !event.repeat) retryLevel();
  if (event.code === 'KeyM' && !event.repeat) toggleSound();
});

window.addEventListener('keyup', event => {
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') keys.left = false;
  if (event.code === 'ArrowRight' || event.code === 'KeyD') keys.right = false;
});

window.addEventListener('blur', () => {
  keys.left = false;
  keys.right = false;
  jumpBuffer = 0;
  if (game.mode === 'playing') pauseGame();
});

startButton.addEventListener('click', handlePrimaryAction);
menuButton.addEventListener('click', showMenu);
pauseButton.addEventListener('click', togglePause);
soundButton.addEventListener('click', toggleSound);
levelButtons.forEach((button, index) => {
  button.addEventListener('click', () => startLevel(index, 0));
});
bindHold(touchLeft, 'left');
bindHold(touchRight, 'right');
touchJump.addEventListener('pointerdown', event => {
  event.preventDefault();
  if (game.mode === 'playing') jumpBuffer = 8;
  else startButton.click();
});

soundButton.textContent = progress.muted ? 'Son : OFF' : 'Son : ON';
game.timeLeft = level.time;
updateHUD();
showMenu();
game.lastTimestamp = performance.now();
requestAnimationFrame(frame);
