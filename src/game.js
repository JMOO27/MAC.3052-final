import { generateWord, checkWordSolution } from "./word.js";
import { rows, updateSquare, updateSquareStates } from "./gameObjects.js";

let wordSolution = null;
let rowCount = 0;
let currentRow = 0;
const board = document.getElementById("board");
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
    gameMessage.textContent = "";
    replayButton.hidden = true;
}

function createGame() {
    cleanGameState();
    wordSolution = generateWord();
    rowCount = Math.floor(Math.random() * 3) + 4;
    initializeBoard();
    document.addEventListener("keydown", handleKey);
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

function handleKey(event) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    const row = rows[currentRow];
    const firstEmpty = row.findIndex(square => square.get(null) === "EMPTY");
    const full = firstEmpty === -1;

    if (event.key === "Enter") {
        if (!full) return;

        const wordScore = checkWordSolution(row, wordSolution);
        updateSquareStates(currentRow, wordScore);
        revealVisualRowScore();
        if (checkWinState(wordScore)) {
            document.removeEventListener("keydown", handleKey);
        } else {
            currentRow++;
        }
    } else if (event.key === "Backspace" || event.key === "Delete") {
        // Letters always fill from the left, so there are no gaps.
        const lastFilled = full ? row.length - 1 : firstEmpty - 1;
        if (lastFilled >= 0) {
            updateSquare(currentRow, lastFilled, null);
            renderSquareCharacter(lastFilled);
        }
    } else if (!full && /^[A-Za-z]$/.test(event.key)) {
        updateSquare(currentRow, firstEmpty, event.key.toUpperCase());
        renderSquareCharacter(firstEmpty);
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
    gameMessage.textContent = message;
    replayButton.hidden = false;
}

replayButton.addEventListener("click", createGame);
createGame();
