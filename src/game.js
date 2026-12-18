import { generateWord, checkWordSolution } from "./word.js";
import { rows, updateSquare, updateSquareStates } from "./gameObjects.js";

let wordSolution = null;
let rowCount = 0;
let currentRow = 0;
const greyLetters = new Set();
const timer = document.getElementById("timer");
const timerDuration = 60;
const timeReduction = 5;
const minimumDuration = 20;
let puzzleDuration = timerDuration;
let timeRemaining;
let timerInterval = null;
let streak = 0;
let blurbTimeout = null;

const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const streakDisplay = document.getElementById("streak");
const gameMessage = document.getElementById("game-message");
const replayButton = document.getElementById("replay");

const LoseMessage = "Boo-hoo, you lose!";
const blurbs = await loadBlurbs();

async function loadBlurbs() {
    const fallback = ["Nice!"];
    try {
        const response = await fetch(new URL("../blurbs/main.txt", import.meta.url));
        if (!response.ok) return fallback;

        const text = await response.text();
        const lines = text.split("\n").map(line => line.trim()).filter(line => line !== "");
        return lines.length ? lines : fallback;
    } catch {
        return fallback;
    }
}

function renderText(message = "") {
    // A previous blurb must never clear a newer message or a loss.
    clearTimeout(blurbTimeout);
    blurbTimeout = null;
    streakDisplay.textContent = `${streak}x Streak`;
    gameMessage.textContent = message;
}

function startTimer() {
    timeRemaining = puzzleDuration;
    timer.textContent = `Timer: ${timeRemaining}`;
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    timeRemaining--;
    // Zero is still playable until the next tick.
    if (timeRemaining < 0) {
        renderGameStateMessage(LoseMessage, false);
        return;
    }
    timer.textContent = `Timer: ${timeRemaining}`;
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function cleanGameState() {
    stopTimer();
    board.replaceChildren();
    rows.length = 0;
    currentRow = 0;
    rowCount = 0;
    wordSolution = null;

    board.removeAttribute("data-result");
    greyLetters.clear();
    for (const button of keyboard.querySelectorAll("button.grey")) {
        button.classList.remove("grey");
        button.removeAttribute("aria-disabled");
    }
    keyboard.disabled = false;
    replayButton.hidden = true;
}

function startNewRun() {
    streak = 0;
    renderText();
    puzzleDuration = timerDuration;
    createGame();
}

function createGame() {
    cleanGameState();
    wordSolution = generateWord();
    rowCount = Math.floor(Math.random() * 3) + 4;
    initializeBoard();
    startTimer();
}

function initializeKeyboard() {
    for (const letters of ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]) {
        const row = document.createElement("div");
        row.className = "row";

        for (const letter of letters) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = letter;
            button.addEventListener("click", () => enterLetter(letter));
            row.appendChild(button);
        }

        keyboard.appendChild(row);
    }
}

function initializeBoard() {
    const squaresPerRow = wordSolution.length;
    const hintCount = squaresPerRow < 2 ? 0 : Math.max(1, Math.floor(squaresPerRow / 3));
    const hintIndices = new Set();

    // Pick columns once so every row starts with the same hints.
    const available = [];
    for (let i = 0; i < squaresPerRow; i++) available.push(i);
    for (let i = 0; i < hintCount; i++) {
        const pick = Math.floor(Math.random() * available.length);
        hintIndices.add(available[pick]);
        available.splice(pick, 1);
    }

    for (let i = 0; i < rowCount; i++) {
        const row = [];
        const rowElement = document.createElement("div");
        rowElement.className = "row";

        for (let j = 0; j < squaresPerRow; j++) {
            const box = document.createElement("div");
            box.className = "square";
            if (hintIndices.has(j)) {
                row.push(new Map([[wordSolution[j], "HINT"]]));
                box.textContent = wordSolution[j];
            } else {
                row.push(new Map([[null, "EMPTY"]]));
            }
            rowElement.appendChild(box);
        }

        rows.push(row);
        board.appendChild(rowElement);
    }
}

function renderSquareCharacter(index) {
    const [letter] = rows[currentRow][index].keys();
    board.children[currentRow].children[index].textContent = letter ?? "";
}

function revealVisualRowScore(wordScore) {
    const boxes = board.children[currentRow].children;
    for (let i = 0; i < wordScore.length; i++) {
        boxes[i].style.backgroundColor = wordScore[i].toLowerCase();
    }
}

function updateKeyboardState() {
    for (const square of rows[currentRow]) {
        const [letter] = square.keys();
        if (square.get(letter) === "GREY") greyLetters.add(letter);
    }

    for (const button of keyboard.querySelectorAll("button")) {
        if (greyLetters.has(button.textContent)) {
            button.classList.add("grey");
            button.setAttribute("aria-disabled", "true");
        }
    }
}

function firstEmptySquare() {
    return rows[currentRow].findIndex(square => square.get(null) === "EMPTY");
}

function enterLetter(letter) {
    letter = letter.toUpperCase();
    if (greyLetters.has(letter)) return;

    const index = firstEmptySquare();
    if (index === -1) return;

    updateSquare(currentRow, index, letter);
    renderSquareCharacter(index);
}

function handleKey(event) {
    if (keyboard.disabled || event.ctrlKey || event.altKey || event.metaKey) return;

    if (/^[A-Za-z]$/.test(event.key)) {
        enterLetter(event.key);
        return;
    }

    const row = rows[currentRow];

    if (event.key === "Enter") {
        // Submit the guess without also clicking the focused letter button.
        if (keyboard.contains(event.target)) event.preventDefault();
        if (firstEmptySquare() !== -1) return;

        const wordScore = checkWordSolution(row, wordSolution);
        updateSquareStates(currentRow, wordScore);
        revealVisualRowScore(wordScore);
        updateKeyboardState();
        if (!checkWinState(wordScore)) currentRow++;
    } else if (event.key === "Backspace" || event.key === "Delete") {
        for (let i = row.length - 1; i >= 0; i--) {
            const [state] = row[i].values();
            if (state !== "FILLED") continue;

            updateSquare(currentRow, i, null);
            renderSquareCharacter(i);
            break;
        }
    }
}

function checkWinState(wordScore) {
    if (wordScore.every(state => state === "GREEN")) {
        streak++;
        puzzleDuration = Math.max(minimumDuration, puzzleDuration - timeReduction);
        createGame();

        const blurb = blurbs[Math.floor(Math.random() * blurbs.length)];
        renderText(blurb);
        blurbTimeout = setTimeout(() => renderText(), 3000);
    } else if (currentRow + 1 === rowCount) {
        renderGameStateMessage(LoseMessage, false);
    } else {
        return false;
    }

    return true;
}

function renderGameStateMessage(message, won) {
    stopTimer();
    board.dataset.result = won ? "win" : "loss";
    keyboard.disabled = true;
    renderText(message);
    replayButton.hidden = false;
}

initializeKeyboard();
document.addEventListener("keydown", handleKey);
replayButton.addEventListener("click", startNewRun);
startNewRun();
