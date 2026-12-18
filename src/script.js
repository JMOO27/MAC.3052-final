const rowCount = 6;
const wordSolution = await generateWord();

const rows = [];
let currentRow = 0;
const board = document.getElementById("board");

async function generateWord() {
    const response = await fetch("../word_bank/popular.txt");
    if (!response.ok) {
        throw new Error(`Could not load the word bank: ${response.status}`);
    }

    const text = await response.text();
    const words = text.trimEnd().split(/\r?\n/);
    const lineNumber = Math.floor(Math.random() * words.length) + 1;

    console.log(`The word solution is: ${words[lineNumber - 1]}`);
    return words[lineNumber - 1].toUpperCase();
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

function updateSquare(index, letter) {
    const square = rows[currentRow][index];
    square.clear();
    square.set(letter, letter === null ? "EMPTY" : "FILLED");
    board.children[currentRow].children[index].textContent = letter ?? "";
}

function checkWordSolution(row) {
    const wordScore = [];
    let userSolution = "";

    // Each square stores its letter as the map key and its state as the value.
    for (const square of row) {
        const [letter] = square.keys();
        userSolution += letter;
    }

    const letters = wordSolution.split("");
    for (let i = 0; i < letters.length; i++) {
        if (letters[i] === userSolution[i]) {
            wordScore[i] = "GREEN";
        } else if (letters.includes(userSolution[i])) {
            wordScore[i] = "YELLOW";
        } else {
            wordScore[i] = "GREY";
        }
    }

    return wordScore;
}

function updateSquareStates(rowNumber, wordStates) {
    const row = rows[rowNumber];
    for (let i = 0; i < row.length; i++) {
        const [letter] = row[i].keys();
        row[i].set(letter, wordStates[i]);
    }
}

function updateRow(rowNumber, wordStates) {
    updateSquareStates(rowNumber, wordStates);

    const row = rows[rowNumber];
    const boxes = board.children[rowNumber].children;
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

        const wordScore = checkWordSolution(row);
        updateRow(currentRow, wordScore);

        if (currentRow + 1 < rows.length) {
            currentRow++;
        } else {
            document.removeEventListener("keydown", handleKey);
        }
    } else if (event.key === "Backspace" || event.key === "Delete") {
        // Letters always fill from the left, so there are no gaps.
        const lastFilled = full ? row.length - 1 : firstEmpty - 1;
        if (lastFilled >= 0) {
            updateSquare(lastFilled, null);
        }
    } else if (!full && /^[A-Za-z]$/.test(event.key)) {
        updateSquare(firstEmpty, event.key.toUpperCase());
    }
}

initializeBoard();
document.addEventListener("keydown", handleKey);
