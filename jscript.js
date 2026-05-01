let pet = { name: "", 
    color: "", 
    hunger: 70, 
    energy: 80, 
    isSleeping: false };

let history = [];
let gameCount = 0;
let pX = 0, pY = 0;

// On Load: Check for save data
window.onload = () => {
    const saved = localStorage.getItem("pettrainingmemories");
    if (saved) {
        pet = JSON.parse(saved);
        switchView('start-playing');
        startTimers();
    }
};

function adopt(color) {
    const name = document.getElementById('pet-name').value;
    if (!name) 
        return alert("Please name your pet!");
    pet.name = name;
    pet.color = color;

    switchView('start-playing');
    startTimers();
}

function resetGame() {
    if(confirm("Do you want to delete your pet and start over?")) {
        localStorage.removeItem("pettrainingmemories");
        location.reload(); // Refreshes the page to show the adoption screen
    }
}

function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));

    document.getElementById('start-playing').classList.remove('hidden'); 
    
    if (viewId === 'view-maze') {
        document.getElementById('play-maze').classList.remove('hidden');
        resetMaze();
    } else {
        document.getElementById('play-maze').classList.add('hidden');
    }
    updateUI();
}

function startTimers() {
    setInterval(() => {
        if (!pet.isSleeping) {
            pet.hunger = Math.max(0, pet.hunger - 5);
            pet.energy = Math.max(0, pet.energy - 3);
            console.log("Hunger: ",pet.hunger)
            updateUI();
        }
    }, 3000);
}

function updateUI() {
    document.getElementById('pet-names').innerText = pet.name;
    document.getElementById('pet-look').style.backgroundColor = pet.color;
    document.getElementById('bar-hunger').style.width = pet.hunger + "%";
    document.getElementById('bar-energy').style.width = pet.energy + "%";
    
    const msg = document.getElementById('feedback-text');
    if (pet.hunger < 30) msg.innerText = "I'm hungry! 🥣";
    else if (pet.energy < 30) msg.innerText = "I'm sleepy... 😴";
    else msg.innerText = "I am doing great!";
}

function actionFeed() { pet.hunger = Math.min(100, pet.hunger + 25); updateUI(); }

function actionSleep() {
    pet.isSleeping = !pet.isSleeping;
    document.getElementById('pet-look').style.opacity = pet.isSleeping ? "0.4" : "1";
    if (pet.isSleeping) {
        let sleepInt = setInterval(() => {
            if (!pet.isSleeping || pet.energy >= 100) clearInterval(sleepInt);
            pet.energy = Math.min(100, pet.energy + 10);
            updateUI();
        }, 1000);
    }
}

function actionSave() {
    localStorage.setItem("pettrainingmemories", JSON.stringify(pet));
    alert("ResultSaved!");
}

// Maze Logic
function resetMaze() { pX = 0; pY = 0; updateMazePlayer(); }

function updateMazePlayer() {
    const playerEl = document.getElementById('player');
    playerEl.style.left = pX + "px";
    playerEl.style.top = pY + "px";

    if (pX >= 260 && pY >= 260) {
        gameCount++;
        let score = Math.ceil(pet.energy / 10);
        history.push({ name: pet.name, num: gameCount, score: score });
        updateHistoryTable();
        alert("Caught the Pray! Score: " + score + "/10");
        switchView('start-playing');
    }
}

function updateHistoryTable() {
    const body = document.getElementById('history-body');
    body.innerHTML = history.map(h => `<tr><td>${h.name}</td><td>${h.num}</td><td>${h.score}</td></tr>`).join('');
}

window.addEventListener('keydown', (e) => {
    if (document.getElementById('play-maze').classList.contains('hidden')) return;
    const step = 20;
    if (e.key === "ArrowUp" && pY > 0) pY -= step;
    if (e.key === "ArrowDown" && pY < 260) pY += step;
    if (e.key === "ArrowLeft" && pX > 0) pX -= step;
    if (e.key === "ArrowRight" && pX < 260) pX += step;
    updateMazePlayer();
});
updateUI();