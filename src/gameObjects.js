export const rows = [];

export function updateSquare(rowNumber, index, letter) {
    const square = rows[rowNumber][index];
    const [state] = square.values();
    const requiredState = letter === null ? "FILLED" : "EMPTY";
    if (state !== requiredState) return;

    square.clear();
    square.set(letter, letter === null ? "EMPTY" : "FILLED");
}

export function updateSquareStates(rowNumber, wordStates) {
    const row = rows[rowNumber];
    for (let i = 0; i < row.length; i++) {
        const [letter] = row[i].keys();
        if (row[i].get(letter) === "FILLED") {
            row[i].set(letter, wordStates[i]);
        }
    }
}
