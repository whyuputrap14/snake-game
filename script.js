const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const statusElement = document.getElementById("status");
const uiLayer = document.getElementById("ui-layer");
const startBtn = document.getElementById("startBtn");

const box = 15;
let score = 0;
let d = "RIGHT";
let game;
let isPaused = false;
let gameStarted = false;

// Audio Context
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(freq, type, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + duration);
}

// Inisialisasi Ular
let snake = [{x: 10 * box, y: 15 * box}, {x: 9 * box, y: 15 * box}];
let food = spawnFood();

function spawnFood() {
    return {
        x: Math.floor(Math.random() * (canvas.width/box)) * box,
        y: Math.floor(Math.random() * (canvas.height/box)) * box
    };
}

// Kontrol
document.addEventListener("keydown", (e) => {
    if (!gameStarted) return;
    
    // Toggle Pause dengan tombol 'P'
    if (e.key.toLowerCase() === 'p') {
        togglePause();
        return;
    }

    if (isPaused) return;

    if (e.keyCode == 37 && d != "RIGHT") d = "LEFT";
    else if (e.keyCode == 38 && d != "DOWN") d = "UP";
    else if (e.keyCode == 39 && d != "LEFT") d = "RIGHT";
    else if (e.keyCode == 40 && d != "UP") d = "DOWN";
});

function togglePause() {
    isPaused = !isPaused;
    statusElement.innerText = isPaused ? "PAUSED" : "ACTIVE";
    uiLayer.style.display = isPaused ? "flex" : "none";
    document.getElementById("title").innerText = "PAUSED";
    document.getElementById("message").innerText = "Tekan 'P' untuk lanjut";
    startBtn.style.display = "none"; // Sembunyikan tombol start saat pause
}

function startGame() {
    gameStarted = true;
    uiLayer.style.display = "none";
    statusElement.innerText = "ACTIVE";
    score = 0;
    scoreElement.innerText = "0";
    if (game) clearInterval(game);
    game = setInterval(draw, 100);
    playSound(400, "sine", 0.2);
}

startBtn.addEventListener("click", startGame);

function draw() {
    if (isPaused) return;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Makanan
    ctx.fillStyle = "#ff4081";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ff4081";
    ctx.fillRect(food.x, food.y, box, box);

    // Kepala Ular
    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if (d == "LEFT") snakeX -= box;
    if (d == "UP") snakeY -= box;
    if (d == "RIGHT") snakeX += box;
    if (d == "DOWN") snakeY += box;

    if (snakeX == food.x && snakeY == food.y) {
        score++;
        scoreElement.innerText = score;
        playSound(800, "sine", 0.1);
        food = spawnFood();
    } else {
        snake.pop();
    }

    let newHead = {x: snakeX, y: snakeY};

    // Game Over
    if (snakeX < 0 || snakeX >= canvas.width || snakeY < 0 || snakeY >= canvas.height || 
        snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
        
        playSound(150, "sawtooth", 0.5);
        clearInterval(game);
        gameStarted = false;
        uiLayer.style.display = "flex";
        document.getElementById("title").innerText = "GAME OVER";
        document.getElementById("message").innerText = "Energy terkumpul: " + score;
        startBtn.innerText = "RETRY";
        startBtn.style.display = "inline-block";
        
        // Reset data game
        snake = [{x: 10 * box, y: 15 * box}, {x: 9 * box, y: 15 * box}];
        d = "RIGHT";
        return;
    }

    snake.unshift(newHead);

    // Gambar Ular
    snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? "#fff" : "#00e5ff";
        ctx.shadowBlur = 5;
        ctx.fillRect(seg.x, seg.y, box-1, box-1);
    });
}