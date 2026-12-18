import { generateWord, checkWordSolution } from "./word.js";
import { rows, updateSquare, updateSquareStates } from "./gameObjects.js";

let wordSolution = null;
let rowCount = 0;
let currentRow = 0;
const greyLetters = new Set();
const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const gameMessage = document.getElementById("game-message");
const replayButton = document.getElementById("replay");

const winMessage = "Congrats on your win!";
const LoseMessage = "Boo-hoo, you lose!";

function cleanGameState() {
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
    gameMessage.textContent = "";
    replayButton.hidden = true;
}

function createGame() {
    cleanGameState();
    wordSolution = generateWord();
    rowCount = Math.floor(Math.random() * 3) + 4;
    initializeBoard();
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

    for (let i = 0; i < rowCount; i++) {
        const row = [];
        const rowElement = document.createElement("div");
        rowElement.className = "row";

        for (let j = 0; j < squaresPerRow; j++) {
            row.push(new Map([[null, "EMPTY"]]));

            const box = document.createElement("div");
            box.className = "square";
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

function revealVisualRowScore() {
    const row = rows[currentRow];
    const boxes = board.children[currentRow].children;
    for (let i = 0; i < row.length; i++) {
        const [state] = row[i].values();
        boxes[i].style.backgroundColor = state.toLowerCase();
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
    const firstEmpty = firstEmptySquare();
    const full = firstEmpty === -1;

    if (event.key === "Enter") {
        // Submit the guess without also clicking the focused letter button.
        if (keyboard.contains(event.target)) event.preventDefault();
        if (!full) return;

        const wordScore = checkWordSolution(row, wordSolution);
        updateSquareStates(currentRow, wordScore);
        revealVisualRowScore();
        updateKeyboardState();
        if (!checkWinState(wordScore)) currentRow++;
    } else if (event.key === "Backspace" || event.key === "Delete") {
        // Letters always fill from the left, so there are no gaps.
        const lastFilled = full ? row.length - 1 : firstEmpty - 1;
        if (lastFilled >= 0) {
            updateSquare(currentRow, lastFilled, null);
            renderSquareCharacter(lastFilled);
        }
    }
}

function checkWinState(wordScore) {
    if (wordScore.every(state => state === "GREEN")) {
        renderGameStateMessage(winMessage, true);
    } else if (currentRow + 1 === rowCount) {
        renderGameStateMessage(LoseMessage, false);
    } else {
        return false;
    }

    return true;
}

function renderGameStateMessage(message, won) {
    board.dataset.result = won ? "win" : "loss";
    keyboard.disabled = true;
    gameMessage.textContent = message;
    replayButton.hidden = false;
}

initializeKeyboard();
document.addEventListener("keydown", handleKey);
replayButton.addEventListener("click", createGame);
createGame();
