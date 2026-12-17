const rowCount = 6;
const squaresPerRow = 8;

const rows = [];
let currentRow = 0;
const board = document.getElementById("board");

function initializeBoard() {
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

function handleKey(event) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    const row = rows[currentRow];
    const firstEmpty = row.findIndex(square => square.get(null) === "EMPTY");
    const full = firstEmpty === -1;

    if (event.key === "Enter") {
        if (full && currentRow + 1 < rows.length) {
            currentRow++;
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
