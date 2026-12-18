// Load the bank once so each replay can pick a word immediately.
const response = await fetch(new URL("../word_bank/popular.txt", import.meta.url));
if (!response.ok) {
    throw new Error(`Could not load the word bank: ${response.status}`);
}

const text = await response.text();
const words = text.trimEnd().split(/\r?\n/);

export function generateWord() {
    const lineNumber = Math.floor(Math.random() * words.length) + 1;

    console.log(`The word solution is: ${words[lineNumber - 1]}`);
    return words[lineNumber - 1].toUpperCase();
}

export function checkWordSolution(row, wordSolution) {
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
