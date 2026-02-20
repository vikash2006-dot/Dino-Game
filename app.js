const dino = document.getElementById("dino");
const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const message = document.getElementById("message");
const obstacleContainer = document.getElementById("obstacle-container");
const cloudContainer = document.getElementById("cloud-container");

let score = 0;
let highScore = 0;
let speed = 6;
let gameStarted = false;
let gameOver = false;
let animationFrameId;

let obstacles = [];
let obstacleSpawnTimer;
let cloudSpawnTimer;

let verticalVelocity = 0;
let gravity = 0.8;
let isOnGround = true;
let dinoBottom = 0;

let isNight = false;

startBtn.onclick = startGame;
restartBtn.onclick = restartGame;

document.addEventListener("keydown", e => {
  if ((e.code === "Space" || e.code === "ArrowUp") && gameStarted) {
    jump();
  }
});

function startGame() {
  if (gameStarted) return;
  gameStarted = true;
  gameOver = false;
  message.textContent = "";
  startBtn.disabled = true;
  createObstacle();
  createCloud();
  gameLoop();
}

function jump() {
  if (!isOnGround || gameOver) return;
  verticalVelocity = 15;
  isOnGround = false;
}

function gameLoop() {
  if (gameOver) return;

  // Physics Jump
  if (!isOnGround) {
    dinoBottom += verticalVelocity;
    verticalVelocity -= gravity;

    if (dinoBottom <= 0) {
      dinoBottom = 0;
      isOnGround = true;
    }
    dino.style.bottom = dinoBottom + "px";
  }

  // Move obstacles
  obstacles.forEach((obj, index) => {
    obj.x -= speed;
    obj.element.style.left = obj.x + "px";

    const dinoRect = dino.getBoundingClientRect();
    const obstacleRect = obj.element.getBoundingClientRect();

    if (
      dinoRect.right - 10 > obstacleRect.left &&
      dinoRect.left + 10 < obstacleRect.right &&
      dinoRect.bottom - 5 > obstacleRect.top
    ) {
      endGame();
    }

    if (obj.x < -100) {
      obj.element.remove();
      obstacles.splice(index, 1);
    }
  });

  // Score
  score++;
  if (score > highScore) highScore = score;

  scoreDisplay.textContent = score.toString().padStart(4, "0");
  highScoreDisplay.textContent = highScore.toString().padStart(4, "0");

  if (score % 400 === 0) speed += 0.5;

  // Day/Night Toggle
  if (score >= 500) {
    let cycle = Math.floor((score - 500) / 400);
    if (cycle % 2 === 0 && !isNight) {
      document.body.classList.add("night");
      isNight = true;
    } else if (cycle % 2 === 1 && isNight) {
      document.body.classList.remove("night");
      isNight = false;
    }
  }

  animationFrameId = requestAnimationFrame(gameLoop);
}

function createObstacle() {
  if (gameOver) return;

  const obstacle = document.createElement("div");
  obstacle.classList.add("obstacle");

  const type = Math.floor(Math.random() * 3);

  if (type === 0) {
    obstacle.innerHTML = `<svg width="30" height="50">
      <rect x="10" y="20" width="10" height="30" fill="green"/>
    </svg>`;
  } else if (type === 1) {
    obstacle.innerHTML = `<svg width="60" height="50">
      <rect x="10" y="20" width="10" height="30" fill="green"/>
      <rect x="30" y="20" width="10" height="30" fill="green"/>
    </svg>`;
  } else {
    obstacle.innerHTML = `<svg width="50" height="30">
      <rect x="0" y="10" width="50" height="20" fill="gray"/>
    </svg>`;
  }

  obstacle.style.position = "absolute";
  obstacle.style.bottom = "0";
  obstacle.style.left = "950px";

  obstacleContainer.appendChild(obstacle);

  obstacles.push({ element: obstacle, x: 950 });

  obstacleSpawnTimer = setTimeout(createObstacle, 1500 + Math.random() * 1500);
}

function createCloud() {
  if (gameOver) return;

  const cloud = document.createElement("div");
  cloud.classList.add("cloud");
  cloud.innerHTML = `
    <svg width="60" height="30">
      <ellipse cx="20" cy="15" rx="15" ry="10" fill="lightgray"/>
      <ellipse cx="35" cy="12" rx="15" ry="12" fill="lightgray"/>
      <ellipse cx="50" cy="15" rx="12" ry="10" fill="lightgray"/>
    </svg>
  `;

  cloud.style.left = "950px";
  cloud.style.top = 30 + Math.random() * 60 + "px";

  cloudContainer.appendChild(cloud);

  let cloudX = 950;

  function moveCloud() {
    if (gameOver) {
      cloud.remove();
      return;
    }

    cloudX -= 1.5;
    cloud.style.left = cloudX + "px";

    if (cloudX > -100) {
      requestAnimationFrame(moveCloud);
    } else {
      cloud.remove();
    }
  }

  requestAnimationFrame(moveCloud);
  cloudSpawnTimer = setTimeout(createCloud, 3000 + Math.random() * 2000);
}

function endGame() {
  gameOver = true;
  gameStarted = false;
  cancelAnimationFrame(animationFrameId);
  clearTimeout(obstacleSpawnTimer);
  clearTimeout(cloudSpawnTimer);
  message.textContent = "💥 GAME OVER";
  startBtn.disabled = false;
}

function restartGame() {
  cancelAnimationFrame(animationFrameId);
  clearTimeout(obstacleSpawnTimer);
  clearTimeout(cloudSpawnTimer);

  obstacleContainer.innerHTML = "";
  cloudContainer.innerHTML = "";

  score = 0;
  speed = 6;
  obstacles = [];
  dinoBottom = 0;
  verticalVelocity = 0;
  isOnGround = true;
  isNight = false;
  gameStarted = false;
  gameOver = false;

  document.body.classList.remove("night");
  dino.style.bottom = "0px";
  scoreDisplay.textContent = "0000";
  message.textContent = "";
  startBtn.disabled = false;
}