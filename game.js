// Game configuration
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Level configuration - progressively harder
const levels = [
    {
        level: 1,
        letters: 'ABC'.split(''),
        speed: 0.2,
        spawnInterval: 300,
        scoreToNext: 30,
        name: 'Beginner'
    },
    {
        level: 2,
        letters: 'ABCDEF'.split(''),
        speed: 0.25,
        spawnInterval: 270,
        scoreToNext: 60,
        name: 'Easy'
    },
    {
        level: 3,
        letters: 'ABCDEFGHIJ'.split(''),
        speed: 0.3,
        spawnInterval: 240,
        scoreToNext: 100,
        name: 'Medium'
    },
    {
        level: 4,
        letters: 'ABCDEFGHIJKLMNOP'.split(''),
        speed: 0.35,
        spawnInterval: 210,
        scoreToNext: 150,
        name: 'Hard'
    },
    {
        level: 5,
        letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
        speed: 0.4,
        spawnInterval: 180,
        scoreToNext: Infinity,
        name: 'Expert'
    }
];

// Game state
let gameState = {
    running: false,
    score: 0,
    currentLevel: 0,
    fallingLetters: [],
    particles: []
};

// Letter class
class FallingLetter {
    constructor() {
        const currentLevelConfig = levels[gameState.currentLevel];
        this.letter = currentLevelConfig.letters[Math.floor(Math.random() * currentLevelConfig.letters.length)];
        this.x = Math.random() * (canvas.width - 80) + 40;
        this.y = -60;
        this.size = 80; // Extra large letters for kids
        this.speed = currentLevelConfig.speed;
        this.colors = ['#ff6b9d', '#ffa500', '#4ecdc4', '#9b59b6', '#ff6347'];
        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
        this.wobble = Math.random() * Math.PI * 2;
    }

    update() {
        this.y += this.speed;
        this.wobble += 0.05;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Draw letter shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.font = `bold ${this.size}px Comic Sans MS`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.letter, 3, 3);

        // Draw main letter with wobble
        ctx.fillStyle = this.color;
        ctx.font = `bold ${this.size}px Comic Sans MS`;
        ctx.fillText(this.letter, Math.sin(this.wobble) * 3, 0);

        // Draw outline
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.strokeText(this.letter, Math.sin(this.wobble) * 3, 0);

        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height + 60;
    }
}

// Particle class for celebrations
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 4;
        this.speedX = (Math.random() - 0.5) * 8;
        this.speedY = (Math.random() - 0.5) * 8 - 3;
        this.colors = ['#ff6b9d', '#ffa500', '#4ecdc4', '#9b59b6', '#ffeb3b'];
        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
        this.life = 60;
        this.gravity = 0.2;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.life--;
        this.size *= 0.97;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life / 60;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Draw star shape
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

// Input handling
window.addEventListener('keydown', (e) => {
    if (!gameState.running) return;

    const key = e.key.toUpperCase();

    // Check if pressed key matches any falling letter
    // Find the first (oldest/highest) matching letter
    let matchIndex = -1;
    for (let i = 0; i < gameState.fallingLetters.length; i++) {
        if (gameState.fallingLetters[i].letter === key) {
            matchIndex = i;
            break; // Found the first matching letter
        }
    }

    if (matchIndex !== -1) {
        const letter = gameState.fallingLetters[matchIndex];
        createCelebration(letter.x, letter.y);
        gameState.fallingLetters.splice(matchIndex, 1);
        gameState.score += 10;

        // Check for level up
        const currentLevelConfig = levels[gameState.currentLevel];
        if (gameState.score >= currentLevelConfig.scoreToNext && gameState.currentLevel < levels.length - 1) {
            gameState.currentLevel++;
            showLevelUpMessage();
        }

        updateUI();
        playSuccessSound();
    }
});

// Button controls
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('resetBtn').addEventListener('click', resetGame);

function startGame() {
    if (!gameState.running) {
        gameState.running = true;
        document.getElementById('startBtn').disabled = true;
        document.getElementById('startBtn').textContent = '🎮 Playing...';
        gameLoop();
    }
}

function resetGame() {
    gameState = {
        running: false,
        score: 0,
        currentLevel: 0,
        fallingLetters: [],
        particles: []
    };
    updateUI();
    document.getElementById('startBtn').disabled = false;
    document.getElementById('startBtn').textContent = '▶️ Start Game';
    drawBackground();
}

let levelUpMessageTimer = 0;

function showLevelUpMessage() {
    levelUpMessageTimer = 180; // Show for 3 seconds
}

function createCelebration(x, y) {
    // Create lots of colorful particles
    for (let i = 0; i < 20; i++) {
        gameState.particles.push(new Particle(x, y));
    }
}

// Visual feedback for success (simple animation)
function playSuccessSound() {
    // Create a brief flash effect
    canvas.style.transform = 'scale(1.02)';
    setTimeout(() => {
        canvas.style.transform = 'scale(1)';
    }, 100);
}

function updateUI() {
    document.getElementById('score').textContent = gameState.score;
    const currentLevelConfig = levels[gameState.currentLevel];
    document.getElementById('level').textContent = `${currentLevelConfig.level} - ${currentLevelConfig.name}`;
}

function drawBackground() {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#e0f7fa');
    gradient.addColorStop(1, '#b3e5fc');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (let i = 0; i < 5; i++) {
        const x = (i * 200 + Date.now() / 50) % (canvas.width + 100);
        const y = 50 + i * 80;
        ctx.beginPath();
        ctx.arc(x, y, 40, 0, Math.PI * 2);
        ctx.arc(x + 35, y, 35, 0, Math.PI * 2);
        ctx.arc(x + 70, y, 40, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw simple sun
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(canvas.width - 100, 80, 40, 0, Math.PI * 2);
    ctx.fill();

    // Sun rays
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x1 = canvas.width - 100 + Math.cos(angle) * 50;
        const y1 = 80 + Math.sin(angle) * 50;
        const x2 = canvas.width - 100 + Math.cos(angle) * 65;
        const y2 = 80 + Math.sin(angle) * 65;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
}

function drawEncouragement() {
    // Show level up message
    if (levelUpMessageTimer > 0) {
        levelUpMessageTimer--;
        const currentLevelConfig = levels[gameState.currentLevel];

        ctx.save();
        ctx.fillStyle = '#ff6b9d';
        ctx.font = 'bold 50px Comic Sans MS';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;

        const text = `🎉 Level ${currentLevelConfig.level}! 🎉`;
        ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);

        ctx.font = 'bold 30px Comic Sans MS';
        ctx.strokeText(currentLevelConfig.name, canvas.width / 2, canvas.height / 2 + 50);
        ctx.fillText(currentLevelConfig.name, canvas.width / 2, canvas.height / 2 + 50);
        ctx.restore();
    }

    // Show encouraging messages
    if (gameState.score > 0 && levelUpMessageTimer === 0) {
        ctx.fillStyle = '#4caf50';
        ctx.font = 'bold 30px Comic Sans MS';
        ctx.textAlign = 'center';

        if (gameState.score >= 50) {
            ctx.fillText('🌟 Amazing! 🌟', canvas.width / 2, 50);
        } else if (gameState.score >= 30) {
            ctx.fillText('🎉 Great Job! 🎉', canvas.width / 2, 50);
        } else if (gameState.score >= 10) {
            ctx.fillText('👏 Good Work! 👏', canvas.width / 2, 50);
        }
    }
}

let letterSpawnTimer = 0;

function gameLoop() {
    if (!gameState.running) return;

    // Clear and draw background
    drawBackground();
    drawEncouragement();

    // Spawn new letters based on current level
    const currentLevelConfig = levels[gameState.currentLevel];
    letterSpawnTimer++;
    if (letterSpawnTimer >= currentLevelConfig.spawnInterval) {
        gameState.fallingLetters.push(new FallingLetter());
        letterSpawnTimer = 0;
    }

    // Update and draw falling letters
    for (let i = gameState.fallingLetters.length - 1; i >= 0; i--) {
        const letter = gameState.fallingLetters[i];
        letter.update();
        letter.draw();

        // Remove letters that fell off screen (no penalty for kids)
        if (letter.isOffScreen()) {
            gameState.fallingLetters.splice(i, 1);
        }
    }

    // Update and draw particles
    for (let i = gameState.particles.length - 1; i >= 0; i--) {
        const particle = gameState.particles[i];
        particle.update();
        particle.draw();

        if (particle.isDead()) {
            gameState.particles.splice(i, 1);
        }
    }

    requestAnimationFrame(gameLoop);
}

// Initialize
canvas.style.transition = 'transform 0.1s ease';
drawBackground();
updateUI();
