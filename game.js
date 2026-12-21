'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const timerElement = document.getElementById('timer');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const startButton = document.getElementById('start-button');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GRAVITY = 0.72;
const MOVE_SPEED = 4.4;
const JUMP_SPEED = -13.8;
const ROUND_TIME = 60;
const keys = { left: false, right: false };
let jumpRequested = false;
let lastTime = performance.now();

const platforms = [
  { x: 0, y: 480, width: 960, height: 60, color: '#166534' },
  { x: 110, y: 390, width: 180, height: 20, color: '#15803d' },
  { x: 350, y: 315, width: 170, height: 20, color: '#15803d' },
  { x: 590, y: 390, width: 150, height: 20, color: '#15803d' },
  { x: 770, y: 295, width: 150, height: 20, color: '#15803d' }
];

const coinPositions = [
  { x: 100, y: 440 },
  { x: 200, y: 345 },
  { x: 435, y: 270 },
  { x: 515, y: 440 },
  { x: 660, y: 345 },
  { x: 845, y: 250 }
];

const goal = { x: 855, y: 235, width: 34, height: 60 };
let player;
let coins;
const state = { mode: 'ready', score: 0, timeLeft: ROUND_TIME, message: '', messageTime: 0 };

function resetGame() {
  player = { x: 35, y: 432, width: 38, height: 48, vy: 0, onGround: false };
  coins = coinPositions.map((coin, index) => ({ ...coin, radius: 11, collected: false, id: index }));
  state.score = 0;
  state.timeLeft = ROUND_TIME;
  state.message = '';
  state.messageTime = 0;
  keys.left = false;
  keys.right = false;
  jumpRequested = false;
  scoreElement.textContent = '0';
  timerElement.textContent = String(ROUND_TIME);
}

function startGame() {
  resetGame();
  state.mode = 'running';
  overlay.classList.add('hidden');
  lastTime = performance.now();
}

function endGame(won) {
  state.mode = won ? 'won' : 'lost';
  overlayTitle.textContent = won ? 'Vous avez gagné !' : 'Partie terminée';
  overlayText.textContent = won
    ? `Bravo ! Vous avez collecté ${state.score} pièces avec ${Math.ceil(state.timeLeft)} secondes restantes.`
    : 'Collectez toutes les pièces et atteignez le drapeau avant la fin du chrono.';
  startButton.textContent = 'Rejouer';
  overlay.classList.remove('hidden');
  keys.left = false;
  keys.right = false;
}

function showMessage(text) {
  state.message = text;
  state.messageTime = 2.2;
}

function overlaps(a, b) {
  return a.x < b.x + b.width
    && a.x + a.width > b.x
    && a.y < b.y + b.height
    && a.y + a.height > b.y;
}

function update(step) {
  if (state.mode !== 'running') return;

  state.timeLeft -= step / 60;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    timerElement.textContent = '0';
    endGame(false);
    return;
  }
  timerElement.textContent = String(Math.ceil(state.timeLeft));

  const direction = Number(keys.right) - Number(keys.left);
  player.x += direction * MOVE_SPEED * step;
  player.x = Math.max(0, Math.min(WIDTH - player.width, player.x));

  if (jumpRequested) {
    if (player.onGround) {
      player.vy = JUMP_SPEED;
      player.onGround = false;
    }
    jumpRequested = false;
  }

  const previousBottom = player.y + player.height;
  player.vy += GRAVITY * step;
  player.y += player.vy * step;
  player.onGround = false;

  if (player.vy >= 0) {
    for (const platform of platforms) {
      const horizontal = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      const newBottom = player.y + player.height;
      if (horizontal && previousBottom <= platform.y && newBottom >= platform.y) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.onGround = true;
        break;
      }
    }
  }

  if (player.y > HEIGHT + 80) {
    endGame(false);
    return;
  }

  for (const coin of coins) {
    if (coin.collected) continue;
    const nearestX = Math.max(player.x, Math.min(coin.x, player.x + player.width));
    const nearestY = Math.max(player.y, Math.min(coin.y, player.y + player.height));
    const dx = coin.x - nearestX;
    const dy = coin.y - nearestY;
    if (dx * dx + dy * dy <= coin.radius * coin.radius) {
      coin.collected = true;
      state.score += 1;
      scoreElement.textContent = String(state.score);
      const suffix = state.score > 1 ? 's' : '';
      showMessage(`${state.score} pièce${suffix} collectée${suffix}`);
    }
  }

  if (overlaps(player, goal)) {
    const remaining = coins.filter(coin => !coin.collected).length;
    if (remaining === 0) {
      endGame(true);
      return;
    }
    const suffix = remaining > 1 ? 's' : '';
    showMessage(`Encore ${remaining} pièce${suffix} à collecter !`);
  }

  if (state.messageTime > 0) state.messageTime -= step / 60;
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.arc(28, 8, 18, 0, Math.PI * 2);
  ctx.arc(-28, 10, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#0c4a6e');
  gradient.addColorStop(0.65, '#38bdf8');
  gradient.addColorStop(1, '#bae6fd');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawCloud(150, 100, 1.2);
  drawCloud(480, 75, 0.8);
  drawCloud(790, 135, 1);

  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.lineTo(190, 225);
  ctx.lineTo(380, 480);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#172554';
  ctx.beginPath();
  ctx.moveTo(260, 480);
  ctx.lineTo(520, 180);
  ctx.lineTo(790, 480);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.moveTo(650, 480);
  ctx.lineTo(850, 260);
  ctx.lineTo(960, 390);
  ctx.lineTo(960, 480);
  ctx.closePath();
  ctx.fill();
}

function drawPlatforms() {
  for (const platform of platforms) {
    ctx.fillStyle = platform.color;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(platform.x, platform.y, platform.width, 6);
  }
}

function drawCoins() {
  for (const coin of coins) {
    if (coin.collected) continue;
    const pulse = 1 + Math.sin(performance.now() / 180 + coin.id) * 0.08;
    ctx.save();
    ctx.translate(coin.x, coin.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(-3, -3, coin.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawGoal() {
  const unlocked = coins.every(coin => coin.collected);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(goal.x, goal.y, 4, goal.height);
  ctx.fillStyle = unlocked ? '#4ade80' : '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(goal.x + 4, goal.y);
  ctx.lineTo(goal.x + 46, goal.y + 14);
  ctx.lineTo(goal.x + 4, goal.y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.fillRect(goal.x - 8, goal.y + goal.height - 4, 20, 4);
}

function drawPlayer() {
  const { x, y, width, height } = player;
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 3, y + 16, width - 6, height - 16);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x + 5, y, width - 10, 22);
  ctx.fillStyle = '#082f49';
  ctx.fillRect(x + 11, y + 8, 4, 5);
  ctx.fillRect(x + width - 15, y + 8, 4, 5);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 5, y + height - 6, 10, 6);
  ctx.fillRect(x + width - 15, y + height - 6, 10, 6);
}

function drawMessage() {
  if (state.messageTime <= 0 || state.mode !== 'running') return;
  ctx.font = '700 22px system-ui, sans-serif';
  const textWidth = ctx.measureText(state.message).width;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.fillRect(WIDTH / 2 - textWidth / 2 - 18, 24, textWidth + 36, 48);
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, WIDTH / 2, 48);
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawGoal();
  drawCoins();
  drawPlayer();
  drawMessage();
}

function frame(timestamp) {
  const step = Math.min((timestamp - lastTime) / (1000 / 60), 2);
  lastTime = timestamp;
  update(step);
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', event => {
  const controlledKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyR'];
  if (controlledKeys.includes(event.code)) event.preventDefault();

  if (event.code === 'ArrowLeft' || event.code === 'KeyA') keys.left = true;
  if (event.code === 'ArrowRight' || event.code === 'KeyD') keys.right = true;

  if ((event.code === 'Space' || event.code === 'KeyW' || event.code === 'ArrowUp') && !event.repeat) {
    if (state.mode !== 'running') startGame();
    jumpRequested = true;
  }

  if (event.code === 'KeyR' && !event.repeat) startGame();
});

window.addEventListener('keyup', event => {
  if (event.code === 'ArrowLeft' || event.code === 'KeyA') keys.left = false;
  if (event.code === 'ArrowRight' || event.code === 'KeyD') keys.right = false;
});

window.addEventListener('blur', () => {
  keys.left = false;
  keys.right = false;
  jumpRequested = false;
});

startButton.addEventListener('click', startGame);

resetGame();
requestAnimationFrame(frame);
