let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = false;
let mode = "pvp";
let playerXName = "Player X";
let playerOName = "Player O";

const boardElement = document.getElementById("board");
const statusElement = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");

// Sounds
const clickSound = new Audio("https://www.soundjay.com/button/beep-07.wav");
const winSound = new Audio("https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3");
const drawSound = new Audio("https://www.soundjay.com/button/button-10.wav");

// Step 1: Choose Mode after entering names
function chooseMode(selectedMode) {
    let nameX = document.getElementById("playerXName").value.trim();
    let nameO = document.getElementById("playerOName").value.trim();

    if (nameX) playerXName = nameX;
    if (nameO) playerOName = nameO;
    else if (selectedMode === "pvc") playerOName = "Computer";

    mode = selectedMode;
    document.getElementById("nameForm").style.display = "none";
    document.getElementById("gameArea").style.display = "block";

    startGame();
}

function startGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    gameActive = true;
    statusElement.textContent = `${playerXName}'s turn (X)`;
    renderBoard();
}

function renderBoard() {
    boardElement.innerHTML = "";
    board.forEach((cell, index) => {
        const cellDiv = document.createElement("div");
        cellDiv.classList.add("cell");
        cellDiv.textContent = cell;
        cellDiv.addEventListener("click", () => cellClick(index));
        boardElement.appendChild(cellDiv);
    });
}

function cellClick(index) {
    if (!gameActive || board[index] !== "") return;

    clickSound.play();
    board[index] = currentPlayer;
    renderBoard();

    if (checkWin()) {
        highlightWinningCells();
        let winnerName = currentPlayer === "X" ? playerXName : playerOName;
        statusElement.textContent = `🎉 ${winnerName} Wins!`;
        winSound.play();
        gameActive = false;
        return;
    } else if (board.every(cell => cell !== "")) {
        statusElement.textContent = "🤝 It's a Draw!";
        drawSound.play();
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    let currentName = currentPlayer === "X" ? playerXName : playerOName;
    statusElement.textContent = `${currentName}'s turn (${currentPlayer})`;

    if (mode === "pvc" && currentPlayer === "O" && gameActive) {
        setTimeout(() => {
            let bestMove = findBestMove(board);
            cellClick(bestMove);
        }, 500);
    }
}

function checkWin() {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    return winPatterns.some(pattern =>
        board[pattern[0]] !== "" &&
        board[pattern[0]] === board[pattern[1]] &&
        board[pattern[1]] === board[pattern[2]]
    );
}

function highlightWinningCells() {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    winPatterns.forEach(pattern => {
        if (board[pattern[0]] !== "" &&
            board[pattern[0]] === board[pattern[1]] &&
            board[pattern[1]] === board[pattern[2]]) {
            document.querySelectorAll(".cell").forEach((cell, i) => {
                if (pattern.includes(i)) {
                    cell.classList.add("winning-cell");
                }
            });
        }
    });
}

function resetGame() {
    startGame();
}

// ===== AI (Minimax Algorithm) =====
function isMovesLeft(b) {
    return b.includes("");
}

function evaluate(b) {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    for (let pattern of winPatterns) {
        const [a, c, d] = pattern;
        if (b[a] !== "" && b[a] === b[c] && b[c] === b[d]) {
            if (b[a] === "O") return +10;
            else if (b[a] === "X") return -10;
        }
    }
    return 0;
}

function minimax(b, depth, isMax) {
    let score = evaluate(b);

    if (score === 10) return score - depth;
    if (score === -10) return score + depth;
    if (!isMovesLeft(b)) return 0;

    if (isMax) {
        let best = -1000;
        for (let i = 0; i < 9; i++) {
            if (b[i] === "") {
                b[i] = "O";
                best = Math.max(best, minimax(b, depth + 1, false));
                b[i] = "";
            }
        }
        return best;
    } else {
        let best = 1000;
        for (let i = 0; i < 9; i++) {
            if (b[i] === "") {
                b[i] = "X";
                best = Math.min(best, minimax(b, depth + 1, true));
                b[i] = "";
            }
        }
        return best;
    }
}

function findBestMove(b) {
    let bestVal = -1000;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (b[i] === "") {
            b[i] = "O";
            let moveVal = minimax(b, 0, false);
            b[i] = "";
            if (moveVal > bestVal) {
                bestMove = i;
                bestVal = moveVal;
            }
        }
    }
    return bestMove;
}
