// Elements
const startScreen = document.getElementById('start-screen');
const playBtn = document.getElementById('playBtn');
const messageEl = document.getElementById('message');
const scoreEl = document.getElementById('score');
const gameBoard = document.getElementById('game-board');
const animationContainer = document.getElementById('animation-container');

// Game variables
let level = 1, score = 0, numCells = 16;
let sequence = [], playerSequence = [], lockBoard = false;
let countdown = 5, timerInterval;
let gridColors = [];
const colors = ['#FF5733', '#33FF57', '#3357FF', '#FF33A8', '#FFBB33', '#33FFF3', '#8D33FF', '#FF3333'];

// Hide game elements initially
messageEl.style.display = 'none';
scoreEl.style.display = 'none';
gameBoard.style.display = 'none';
animationContainer.style.display = 'none';

// Activate triangle pulse
playBtn.classList.add('pulse');

// Play button click
playBtn.addEventListener('click', () => {
  // Play click sound
  document.getElementById('click-sound').currentTime = 0;
  document.getElementById('click-sound').play();
  playBtn.classList.remove('pulse'); // stop pulse
  lockBoard = true;                   // prevent clicks during start

  playBtn.style.animation = 'scaleOut 0.4s forwards';
  setTimeout(() => {
    startScreen.classList.add('hidden');
    showGameElements();
    startGame();
    lockBoard = false;               // unlock after game starts
  }, 400);
});

startScreen.addEventListener('click', e => e.stopPropagation()); // prevent clicks falling through

function showGameElements() {
  messageEl.style.display = 'block';
  scoreEl.style.display = 'block';
  gameBoard.style.display = 'grid';
  animationContainer.style.display = 'block';
}

// Start the game
function startGame() {
  level = 1;
  score = 0;
  scoreEl.textContent = `Score: ${score} | Level: ${level} | Time: ${countdown}s`;
  initLevel();
}

// Initialize level
function initLevel() {
  clearInterval(timerInterval);
  playerSequence = [];
  setRandomBackground();
  generateGrid();
  generateSequence();
  shuffleAnimation();
  revealSequence();
}

// Generate grid cells
function generateGrid() {
  gameBoard.innerHTML = '';
  gridColors = [];
  for (let i = 0; i < numCells; i++) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    gridColors.push(color);
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.dataset.index = i;
    cell.style.background = color;
    cell.addEventListener('click', handleClick);
    gameBoard.appendChild(cell);
  }
}

// Generate random sequence
function generateSequence() {
  sequence = [];
  for (let i = 0; i < level; i++) sequence.push(Math.floor(Math.random() * numCells));
}

// Show sequence briefly
function revealSequence() {
  lockBoard = true;
  const cells = document.querySelectorAll('.cell');
  let i = 0;
  const interval = setInterval(() => {
    if (i > 0) cells[sequence[i - 1]].classList.remove('revealed');
    if (i === sequence.length) { clearInterval(interval); lockBoard = false; messageEl.textContent = 'Repeat the sequence!'; startCountdown(); return; }
    cells[sequence[i]].classList.add('revealed');
    i++;
  }, 600);
}

// Player click
function handleClick(e) {
  if (lockBoard) return;
  // Play click sound
  document.getElementById('click-sound').currentTime = 0;
  document.getElementById('click-sound').play();
  const index = parseInt(e.currentTarget.dataset.index);
  const cell = e.currentTarget;
  cell.classList.add('revealed');
  setTimeout(() => cell.classList.remove('revealed'), 300);
  playerSequence.push(index);
  checkInput();
}

// Check input
function checkInput() {
  for (let i = 0; i < playerSequence.length; i++) {
    if (playerSequence[i] !== sequence[i]) { gameOver(); return; }
  }
  if (playerSequence.length === sequence.length) {
    score += level;
    scoreEl.textContent = `Score: ${score} | Level: ${level} | Time: ${countdown}s`;
    level++;
    playerSequence = [];
    randomSwapColors();
    showLevelCompleteAnimation();
    setTimeout(initLevel, 1000);
  }
}

// Random swap colors
function randomSwapColors() {
  const cells = document.querySelectorAll('.cell');
  const swaps = Math.floor(Math.random() * 3) + 1;
  for (let s = 0; s < swaps; s++) {
    const a = Math.floor(Math.random() * numCells);
    const b = Math.floor(Math.random() * numCells);
    [gridColors[a], gridColors[b]] = [gridColors[b], gridColors[a]];
    cells[a].style.background = gridColors[a];
    cells[b].style.background = gridColors[b];
  }
}

// Shuffle animation
function shuffleAnimation() {
  const cells = document.querySelectorAll('.cell');
  cells.forEach(cell => {
    const delay = Math.random() * 300;
    setTimeout(() => {
      cell.classList.add('shuffle');
      setTimeout(() => cell.classList.remove('shuffle'), 400);
    }, delay);
  });
}

// Countdown
function startCountdown() {
  countdown = 5;
  scoreEl.textContent = `Score: ${score} | Level: ${level} | Time: ${countdown}s`;
  timerInterval = setInterval(() => {
    countdown--;
    scoreEl.textContent = `Score: ${score} | Level: ${level} | Time: ${countdown}s`;
    if (countdown <= 0) { clearInterval(timerInterval); gameOver(); }
  }, 1000);
}

// Confetti animation
function showLevelCompleteAnimation() {
  for (let i = 0; i < 30; i++) {
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    confetti.style.left = Math.random() * window.innerWidth + 'px';
    confetti.style.backgroundColor = `hsl(${Math.random() * 360},100%,50%)`;
    confetti.style.animationDuration = (0.8 + Math.random() * 0.7) + 's';
    animationContainer.appendChild(confetti);
    setTimeout(() => animationContainer.removeChild(confetti), 1500);
  }
}

// Random subtle background
function setRandomBackground() {
  const hue = 200 + Math.random() * 60;
  const sat = 30 + Math.random() * 20;
  const light = 10 + Math.random() * 10;
  document.body.style.background = `hsl(${hue}, ${sat}%, ${light}%)`;
}

// Game over
function gameOver() {
  clearInterval(timerInterval);
  lockBoard = true;
  messageEl.textContent = 'Game Over!';
  setTimeout(() => {
    startScreen.classList.remove('hidden');
    playBtn.style.animation = 'scaleIn 0.6s forwards';
    playBtn.classList.add('pulse'); // restart triangle pulse

    messageEl.style.display = 'none';
    scoreEl.style.display = 'none';
    gameBoard.style.display = 'none';
    animationContainer.style.display = 'none';
  }, 800);
}
