 window.onload = () => {

let gameActive = false;
let secretWord = "";
let maskedWord = "";
let validSolutions = [];
let timer = 100;
let health = 100;
let usedGuesses = new Set();
let rageTriggered = false;

const monsterArea = document.getElementById("monsterArea");
const lettersBox = document.getElementById("letters");
const healthBarFill = document.getElementById("healthBarFill");
const healthPercent = document.getElementById("healthPercent");
const dailyScores = {};
const globalScores = {};

// ------------------------------
// DICȚIONAR + CUVINTE INTERZISE
// ------------------------------
let dictionary = [];

const bannedWords = [
    // aici poți adăuga manual cuvinte obscene / insulte / abjecte
];

async function loadDictionary() {
    try {
        const response = await fetch("https://raw.githubusercontent.com/kamilmielnik/romanian-dictionary/master/loc5.txt");
        const text = await response.text();

        dictionary = text
            .split("\n")
            .map(w => w.trim().toLowerCase())
            .map(w => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) // fără diacritice
            .filter(w => /^[a-z]+$/.test(w)) // doar litere
             .filter(w => w.length >= 4 && w.length <= 5)
            .filter(w => !bannedWords.includes(w)); // fără cuvinte interzise

        console.log("Dicționar încărcat. Cuvinte filtrate:", dictionary.length);
    } catch (e) {
        console.error("Eroare la încărcarea dicționarului:", e);
    }
}

// pornește încărcarea dicționarului
loadDictionary();

// ------------------------------
// GIF‑URI OFICIALE (GIPHY)
// ------------------------------
const GIF_VICTORY = "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExMDdrd2gycHlncWtjYWRsb21hOHBqMmplMXFtMGFiejh0bHcxdjV2dCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/4rLwlzwfFDhj8i17hl/giphy.gif";
const GIF_LAST10 = "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExYXB4OHlkejd1djhscWJoYTltZWMwZ2V2cmpscTNybnJuYXNhNTV0cyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/TaETcsm5Hifydfw326/giphy.gif";
const GIF_DEFEATED = "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExeTl5a3gxMHZsN2d0Z3lzOG9kaHN5cnYyeHd5dTlvM2ZodDg3bzUyMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/yKMhHV1ancB4rJcF13/giphy.gif";
const GIF_START = "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExYWYzOHJlZXRvdWJoeWpjcnFyejF1NmhjZGM3bzU3M3pnd2gxMnJiYSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/wnUB9QYPuTMnoS58rP/giphy.gif";

// GREȘIT
const GIF_WRONG_1 = "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXdvN2dpN3Z3Y24zendidW00bTdoNHBjY3J6ODZ4MGxucjNiZGJoZCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/9J8Z2Anvtv3zYxnoMt/giphy.gif";
const GIF_WRONG_2 = "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExZ3E1ZTBobHZoeXV5MnZ0dGt2aGIxaTBjZnhicThqdGsycXRpc2Z1dyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Zy9bLQEtr92vjJ0Jsl/giphy.gif";

// CORECT
const GIF_CORRECT_1 = "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExdGt1cWlkOHk1ZjlhYjN3MmF5cTNsOXllanpyd2thbGlrZTJwb2dzdSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/AFv9OV4iuaBK5zcvrt/giphy.gif";
const GIF_CORRECT_2 = "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExNmFqOHdhY256MWRjczBnNGxtMnZsNWprMThxeTRic3Z5ejI0Z2t1diZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/1n8D4y0Ic1JCx9uGt8/giphy.gif";

// APROAPE RAGE
const GIF_ALMOST_1 = "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExejhpdjExdmkzaXNxd3JranJjOWhhd2w0eGY5YzBkMHV1NDh1eGJxNSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/1n8aCT53vpy68CBK9f/giphy.gif";
const GIF_ALMOST_2 = "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExcmZzd2NyeDVjajVneDlobThlMHhpZHlya2dqMTFvbWhhZDAwczR2bCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Ecjwpi4eOjsNPURQZd/giphy.gif";

// RAGE MODE
const GIF_RAGE = GIF_ALMOST_2;

// ------------------------------
// REPLICI
// ------------------------------
const linesCorrect = [
    "{user} a rupt jocul!",
    "{user} a nimerit-o!",
    "{user} e pe val!",
];

const linesWrong = [
    "{user}, ai dat-o-n bară!",
    "{user}, nu e asta!",
    "{user}, încearcă altceva!",
];

const linesVictory = [
    "Ați câștigat runda!",
    "Bravo, echipă!",
];

const linesDefeat = [
    "V-am rupt!",
    "Gata, jos cu voi!",
];

const linesRage = [
    "{user}, te rup acum!",
    "Gata, intru în RAGE!",
    "Nu mai am răbdare!",
    "Vă rup pe toți!",
];

// ------------------------------
// FUNCȚII DE BAZĂ
// ------------------------------
function setMaskGIF(path) {
    monsterArea.style.backgroundImage = `url('${path}')`;
}

function speak(text) {
    const box = document.getElementById("monsterSpeech");
    box.innerText = text;
    box.style.opacity = 1;

    setTimeout(() => {
        box.style.opacity = 0;
    }, 2000);
}

// ------------------------------
// ALEGERE CUVÂNT + PATTERN + SOLUȚII
// ------------------------------
function chooseSecretWord() {
    if (!dictionary || dictionary.length === 0) {
        speak("Dicționarul nu este încă încărcat!");
        return;
    }

    const words = dictionary;
    secretWord = words[Math.floor(Math.random() * words.length)].toLowerCase();

    const first = secretWord[0];
    const last = secretWord[secretWord.length - 1];

    maskedWord =
        first.toUpperCase() + " " +
        "_ ".repeat(secretWord.length - 2) +
        last.toUpperCase();

    lettersBox.innerText = maskedWord;

    lettersBox.classList.remove("letters-pop");
    void lettersBox.offsetWidth;
    lettersBox.classList.add("letters-pop");

    lettersBox.classList.add("letters-neon");

    validSolutions = words.filter(w =>
        w.length === secretWord.length &&
        w[0] === first &&
        w[w.length - 1] === last
    );
}
 // ------------------------------
// UPDATE HEALTH BAR + RAGE MODE
// ------------------------------
function updateHealthBar() {
    if (health < 0) health = 0;
    if (health > 100) health = 100;

    // Actualizare text viață
    document.getElementById("progress").innerText = "Viață: " + health + "%";

    // Bara verticală
    healthBarFill.style.height = health + "%";
    document.getElementById("healthPercent").innerText = health + "%";

    // Culori în funcție de procent
    if (health <= 15) {
        healthBarFill.classList.add("health-danger");
        healthBarFill.classList.remove("health-warning");
    } 
    else if (health <= 50) {
        healthBarFill.classList.add("health-warning");
        healthBarFill.classList.remove("health-danger");
    } 
    else {
        healthBarFill.classList.remove("health-warning", "health-danger");
    }

    // Efecte vizuale la damage
    monsterArea.classList.add("monster-hit");
    setTimeout(() => monsterArea.classList.remove("monster-hit"), 250);

    monsterArea.classList.add("monster-shake-strong");
    setTimeout(() => monsterArea.classList.remove("monster-shake-strong"), 350);

    // Rage mode
    if (health <= 15) {
        monsterArea.classList.add("rage-mode");
        setMaskGIF(GIF_RAGE);

        if (!rageTriggered) {
            rageTriggered = true;
            speak(linesRage[Math.floor(Math.random() * linesRage.length)]);
        }
    } else {
        monsterArea.classList.remove("rage-mode");
    }

    // Dacă moare
    if (health <= 0) {
        setMaskGIF(GIF_DEFEATED);
        speak(linesDefeat[Math.floor(Math.random() * linesDefeat.length)]);
        setTimeout(resetRound, 2000);
        return;
    }
} 
document.getElementById("healthPercent").innerText = health + "%";
// ------------------------------
// PROCESARE GHICIRE
// ------------------------------
function processGuess(user, guess) {
    if (!gameActive) return;
    if (!guess || guess.length < 2) return;

    const w = guess.toLowerCase();

    if (usedGuesses.has(w)) return;
    usedGuesses.add(w);

    if (!validSolutions.includes(w)) {
        health += 10;
        if (health > 100) health = 100;

        // GIF greșit randomizat
        setMaskGIF(Math.random() < 0.5 ? GIF_WRONG_1 : GIF_WRONG_2);

        speak(
            linesWrong[Math.floor(Math.random() * linesWrong.length)]
                .replace("{user}", user)
        );

        addScore(user, -10);
        updateHealthBar();
        return;
    }

    // CORECT
    health -= 20;
    if (health < 0) health = 0;

    // GIF corect randomizat
    setMaskGIF(Math.random() < 0.5 ? GIF_CORRECT_1 : GIF_CORRECT_2);

    speak(
        linesCorrect[Math.floor(Math.random() * linesCorrect.length)]
            .replace("{user}", user)
    );

    addScore(user, +20);
    updateHealthBar();
}

// ------------------------------
// TIMER
// ------------------------------
setInterval(() => {
    if (!gameActive) return;

    timer -= 1;
    if (timer < 0) timer = 0;

    const t = document.getElementById("timer");
    t.innerText = "Timp: " + timer;

    if (timer <= 10 && timer > 0) {
        setMaskGIF(GIF_LAST10);
        t.classList.add("timer-danger");
    }

    if (timer === 0) {
        setMaskGIF(GIF_VICTORY);
        speak(linesVictory[Math.floor(Math.random() * linesVictory.length)]);
        setTimeout(resetRound, 2000);
    }
}, 1000);

// ------------------------------
// RESET RUNDĂ
// ------------------------------
function resetRound() {
    if (!gameActive) return;

    if (!dictionary || dictionary.length === 0) {
        speak("Dicționarul nu este încă încărcat!");
        return;
    }

    timer = 100;
    health = 100;
    usedGuesses.clear();
    rageTriggered = false;

    monsterArea.classList.remove("rage-mode");

    setMaskGIF(GIF_START);
    speak("Rundă nouă! Hai să vedem ce puteți!");

    chooseSecretWord();
    updateHealthBar();
}

// ------------------------------
// SCOR
// ------------------------------
function addScore(user, delta) {
    if (!user) return;
    if (!dailyScores[user]) dailyScores[user] = 0;
    if (!globalScores[user]) globalScores[user] = 0;

    dailyScores[user] += delta;
    globalScores[user] += delta;
}

function getSortedScores(obj) {
    return Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .filter(([_, score]) => score !== 0);
}

// ------------------------------
// COMENZI CHAT
// ------------------------------
function handleCommand(user, message) {
    const cmd = message.toLowerCase().trim();
    const box = document.getElementById("scoreBox");

    function showBox(html) {
        box.innerHTML = html;
        box.style.display = "block";

        box.classList.remove("scorebox-pop");
        void box.offsetWidth;
        box.classList.add("scorebox-pop");

        setTimeout(() => box.style.display = "none", 5000);
    }

    if (cmd === "#startword") {
        gameActive = true;
        resetRound();
        return;
    }

    if (cmd === "#stopword") {
        gameActive = false;
        speak("Joc oprit.");
        return;
    }

    if (cmd === ".top") {
        const sorted = getSortedScores(dailyScores).slice(0, 5);
        let html = "<b>TOP ZILNIC</b><br><br>";

        if (sorted.length === 0) html += "Nimeni nu are puncte.";
        else sorted.forEach(([u, score], i) => html += `${i + 1}. ${u} — ${score}p<br>`);

        showBox(html);
        return;
    }

    if (cmd === ".global") {
        const sorted = getSortedScores(globalScores).slice(0, 5);
        let html = "<b>TOP GLOBAL</b><br><br>";

        if (sorted.length === 0) html += "Nimeni nu are puncte.";
        else sorted.forEach(([u, score], i) => html += `${i + 1}. ${u} — ${score}p<br>`);

        showBox(html);
        return;
    }

    if (cmd === ".score") {
        const sorted = getSortedScores(globalScores);
        const index = sorted.findIndex(([u]) => u === user);
        const place = index >= 0 ? index + 1 : "-";
        const score = globalScores[user] || 0;

        let html = `<b>SCORUL TĂU</b><br><br>${user}<br>Loc global: ${place}<br>Puncte: ${score}`;
        showBox(html);
        return;
    }
}

// ------------------------------
// WEBSOCKET
// ------------------------------
const socket = new WebSocket("ws://localhost:62024");

socket.onmessage = (event) => {
    let packet;
    try { packet = JSON.parse(event.data); }
    catch { return; }

    if (packet.event === "chat") {
        const message = (packet.data.comment || "").trim();
        const user =
            packet.data.nickname ||
            packet.data.displayName ||
            packet.data.username ||
            packet.data.user ||
            "Anonim";

        if (message.startsWith("#startword") || message.startsWith("#stopword") || message.startsWith(".")) {
            handleCommand(user, message);
            return;
        }

        if (message.startsWith("#")) {
            const guess = message.substring(1).trim();
            processGuess(user, guess);
        }
    }
};

}; // final window.onload