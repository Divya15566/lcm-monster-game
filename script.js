// ==== DOM Elements ====
const question = document.getElementById('question');
const optionsDiv = document.getElementById('options');
const feedback = document.getElementById('feedback');
const nextBtn = document.getElementById('nextBtn');
const skipBtn = document.getElementById('skipBtn');
const scoreSpan = document.getElementById('score');
const livesSpan = document.getElementById('lives');
const timerDisplay = document.getElementById('timer');
const monsterEmoji = document.getElementById('monsterEmoji');
const monsterMessage = document.getElementById('monsterMessage');
const correctSound = document.getElementById('correct-sound');
const wrongSound = document.getElementById('wrong-sound');
const fill = document.getElementById('progressFill');
const hintBtn = document.getElementById('hintBtn');
const hintArea = document.getElementById('hintArea');
const confettiHolder = document.getElementById('confetti-holder');
const landingScreen = document.getElementById('landingScreen');
const mainGame = document.getElementById('mainGame');

let score = 0, streak = 0, hunger = 0, maxHunger = 12;
let lives = 3;
let currentAnswer = 0, a = 0, b = 0;
let timer = null;
let timeLeft = 20;
let isAnswering = false;

const messages = [
  "Yum! That was tasty!", "Great job! More, please!",
  "Delicious answer!", "Now you're cooking!", "You're on fire!", "Awesome work!"
];

// Utility Functions
function randomPair() {
  let x = Math.floor(Math.random() * 13) + 3;
  let y = Math.floor(Math.random() * 13) + 3;
  return (x === y ? randomPair() : [x, y]);
}
function gcd(x, y) {
  while (y) [x, y] = [y, x % y];
  return x;
}
function lcm(x, y) {
  return (x * y) / gcd(x, y);
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function resetMonsterFace() {
  monsterEmoji.textContent = '😐';
}

function setMonsterFace(face) {
  if(face === 'happy') monsterEmoji.textContent = '😋';
  else if(face === 'sad') monsterEmoji.textContent = '😓';
  else monsterEmoji.textContent = '😐';
}

function startTimer() {
  timeLeft = 50;
  timerDisplay.textContent = `Time left: ${timeLeft} seconds`;
  timer = setInterval(() => {
    timeLeft--;
    if (timeLeft >= 0) {
      timerDisplay.textContent = `Time left: ${timeLeft} seconds`;
    }
    if (timeLeft === 0) {
      clearInterval(timer);
      handleTimeOut();
    }
  }, 1000);
}

function clearTimer() {
  clearInterval(timer);
  timerDisplay.textContent = '';
}

function handleTimeOut() {
  isAnswering = false;
  loseLife('Time is up! You lost one life.');
  disableOptions(true);
  skipBtn.disabled = true;
  nextBtn.disabled = true;
  setMonsterFace('sad');
}

function disableOptions(disable) {
  Array.from(optionsDiv.children).forEach(b => b.disabled = disable);
}

function loseLife(msg) {
  lives--;
  streak = 0;
  updateLivesDisplay();
  feedback.innerHTML = `<span style="color:#d84315; font-weight:700">${msg}</span>`;
  setMonsterFace('sad');
  monsterMessage.textContent = msg;
  if (lives <= 0) {
    endGame();
  }
}

function updateLivesDisplay() {
  let hearts = '';
  for (let i = 0; i < lives; i++) hearts += '♥';
  livesSpan.textContent = hearts;
}

function endGame() {
  optionsDiv.innerHTML = '';
  nextBtn.style.display = 'none';
  skipBtn.style.display = 'none';
  hintBtn.style.display = 'none';
  question.textContent = 'Game Over!';
  monsterMessage.textContent = `Your final score: ${score} correct answers.`;
  timerDisplay.textContent = '';
  feedback.innerHTML = `
    <p>Lives left: ${lives === 0 ? 0 : lives} </p>
    <p>Thanks for playing!</p>
    <button id="restartBtn">Play Again</button>
  `;
  clearTimer();

  // Style restart button added via css #restartBtn

  document.getElementById('restartBtn').onclick = () => {
    score = 0;
    lives = 3;
    hunger = 0;
    streak = 0;
    scoreSpan.textContent = score;
    updateLivesDisplay();
    nextBtn.style.display = '';
    skipBtn.style.display = '';
    hintBtn.style.display = '';
    feedback.textContent = '';
    question.textContent = '';
    monsterMessage.textContent = '';
    hintArea.textContent = '';
    setMonsterFace(); // idle face
    startGame();
  };
}

function askQuestion() {
  isAnswering = true;
  nextBtn.disabled = true;
  skipBtn.disabled = false;
  feedback.textContent = '';
  hintArea.textContent = '';
  setMonsterFace(); // idle face
  monsterMessage.textContent = 'LCM Monster is waiting for your answer!';

  [a, b] = randomPair();
  currentAnswer = lcm(a, b);
  question.textContent = `What's the LCM of ${a} and ${b}?`;

  let options = [currentAnswer];
  let used = new Set([currentAnswer]);

  while (options.length < 4) {
    let guess = currentAnswer + (Math.floor(Math.random() * 6) - 3) * (Math.floor(Math.random() * 3) + 1);
    guess = Math.abs(guess);
    if (guess < 2) guess = currentAnswer + Math.floor(Math.random() * 4) + 2;
    if (!used.has(guess)) {
      options.push(guess);
      used.add(guess);
    }
  }

  options = shuffle(options);
  optionsDiv.innerHTML = '';

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.textContent = opt;
    btn.disabled = false;
    btn.onclick = () => checkAnswer(opt, btn);
    optionsDiv.appendChild(btn);
  });

  fill.style.width = `${(hunger / maxHunger) * 100}%`;

  startTimer();
}

function showConfetti() {
  const confetti = document.createElement('div');
  confetti.className = 'confetti';
  confetti.innerHTML = '🎉';
  confetti.style.position = 'absolute';
  confetti.style.top = Math.random() * 80 + 'px';
  confetti.style.left = Math.random() * 280 + 'px';
  confetti.style.fontSize = Math.floor(Math.random() * 18 + 22) + 'px';
  confetti.style.opacity = '0.9';
  confettiHolder.appendChild(confetti);
  setTimeout(() => confetti.remove(), 900);
}

function checkAnswer(selected, btn) {
  isAnswering = false;
  clearTimer();
  disableOptions(true);
  skipBtn.disabled = true;
  nextBtn.disabled = false;

  if (selected === currentAnswer) {
    setMonsterFace('happy');
    correctSound.currentTime = 0; 
    correctSound.play();
    monsterMessage.textContent = messages[Math.floor(Math.random() * messages.length)];
    feedback.innerHTML = '<span style="color:green;">Correct!</span>';
    score++;
    hunger++;
    scoreSpan.textContent = score;
    fill.style.width = `${(hunger / maxHunger) * 100}%`;
    streak++;
    if (streak % 3 === 0) {
      for (let i = 0; i < 12; i++) setTimeout(showConfetti, i * 80);
    }

    if (hunger >= maxHunger) {
      monsterMessage.textContent = 'You filled the monster! 🎉';
      hunger = 0;
      fill.style.width = '0%';
    }
  } else {
    loseLife('Wrong answer! You lost one life.');
  }
}

// Skip triggers immediate next question without penalty
skipBtn.onclick = () => {
  clearTimer();
  isAnswering = false;
  disableOptions(true);
  skipBtn.disabled = true;
  nextBtn.disabled = true;
  setMonsterFace();
  feedback.innerHTML = '<i>Question skipped. No score change.</i>';
  monsterMessage.textContent = "Skipping to next question...";
  setTimeout(() => {
    if(lives > 0) askQuestion();
  }, 750);
};

nextBtn.onclick = () => {
  if (lives > 0) {
    askQuestion();
  } else {
    endGame();
  }
};

hintBtn.onclick = function () {
  let multiplesA = [];
  let multiplesB = [];
  for (let i = 1; i <= 10; i++) {
    multiplesA.push(a * i);
    multiplesB.push(b * i);
  }

  let commonMultiples = multiplesA.filter(x => multiplesB.includes(x));

  let hintHtml = `
    <b>Step 1:</b> List multiples of <span style="color:#00897b;">${a}</span> and <span style="color:#00897b;">${b}</span>.<br><br>
    <b>Multiples of ${a}:</b> ${multiplesA.join(', ')}<br>
    <b>Multiples of ${b}:</b> ${multiplesB.join(', ')}<br><br>
    <b>Step 2:</b> Find numbers appearing in both lists: <span style="color:#ff7043;">${commonMultiples.join(', ')}</span><br><br>
    <b>Step 3:</b> The <b>smallest</b> number common to both is the <b>LCM</b>: <span style="color:#e65100; font-weight: 700;">${currentAnswer}</span>.<br><br>
    This means it's the smallest number that both ${a} and ${b} can divide evenly without remainder.
  `;

  hintArea.innerHTML = hintHtml;
};

function showGameScreen() {
  landingScreen.style.display = 'none';
  mainGame.style.display = '';
  score = 0;
  lives = 3;
  hunger = 0;
  streak = 0;
  scoreSpan.textContent = score;
  updateLivesDisplay();
  feedback.textContent = '';
  hintArea.textContent = '';
  nextBtn.style.display = '';
  skipBtn.style.display = '';
  hintBtn.style.display = '';
  nextBtn.disabled = true;
  skipBtn.disabled = false;
  monsterMessage.textContent = '';
  setMonsterFace();

  askQuestion();
}

window.onload = () => {
  landingScreen.style.display = '';
  mainGame.style.display = 'none';
  setMonsterFace();
};

document.getElementById('startBtn').onclick = showGameScreen;

function updateLivesDisplay() {
  let hearts = '';
  for (let i = 0; i < lives; i++) hearts += '♥';
  livesSpan.textContent = hearts;
}
