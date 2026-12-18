export const rows = [];

export function updateSquare(rowNumber, index, letter) {
    const square = rows[rowNumber][index];
    square.clear();
    square.set(letter, letter === null ? "EMPTY" : "FILLED");
}

export function updateSquareStates(rowNumber, wordStates) {
    const row = rows[rowNumber];
    for (let i = 0; i < row.length; i++) {
        const [letter] = row[i].keys();
        row[i].set(letter, wordStates[i]);
    }
}
