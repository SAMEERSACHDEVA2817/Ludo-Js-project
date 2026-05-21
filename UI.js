import { COORDINATES_MAP, PLAYERS } from './constants.js';
import { STEP_LENGTH } from './constants.js';

const diceButtonElement = document.querySelector('#dice-btn');

const playerPiecesElements = {
    P1: document.querySelectorAll('[player-id="P1"].player-piece'),
    P2: document.querySelectorAll('[player-id="P2"].player-piece'),
    P3: document.querySelectorAll('[player-id="P3"].player-piece'),
    P4: document.querySelectorAll('[player-id="P4"].player-piece'),
};

export class UI {
    static listenDiceClick(callback) {
        diceButtonElement.addEventListener('click', callback);
    }

    static listenResetClick(callback) {
        document.querySelector('button#reset-btn').addEventListener('click', callback);
    }

    static listenPieceClick(callback) {
        document.querySelector('.player-pieces').addEventListener('click', callback)
    }

    /**
     * 
     * @param {string} player 
     * @param {Number} piece 
     * @param {Number} newPosition 
     */
    static setPiecePosition(player, piece, newPosition) {
        if (!playerPiecesElements[player] || !playerPiecesElements[player][piece]) {
            console.error(`Player element of given player:${player} and piece: ${piece} not found`);
            return;
        }
        const [x, y] = COORDINATES_MAP[newPosition];

        const pieceElement = playerPiecesElements[player][piece];
        const offset = (newPosition >= 500) ? 0 : 1.8333;
        pieceElement.style.top = (y * STEP_LENGTH + offset) + '%';
        pieceElement.style.left = (x * STEP_LENGTH + offset) + '%';
    }

    static setTurn(index) {
        if (index < 0 || index >= PLAYERS.length) {
            console.error('index out of bound!');
            return;
        }

        const player = PLAYERS[index];

        // Display Player ID with color
        const activePlayerEl = document.querySelector('.active-player');
        activePlayerEl.setAttribute('data-player', player);
        activePlayerEl.querySelector('span').innerText = player;

        const activePlayer = document.querySelector('.player-base.highlight');
        if (activePlayer) {
            activePlayer.classList.remove('highlight');
        }

        // Highlight the active player's base
        document.querySelector(`[player-id=${player}].player-base`).classList.add('highlight');
    }

    static enableDice() {
        diceButtonElement.removeAttribute('disabled');
    }

    static disableDice() {
        diceButtonElement.setAttribute('disabled', '');
    }

    /**
     * 
     * @param {string} player 
     * @param {Number[]} pieces 
     */
    static highlightPieces(player, pieces) {
        pieces.forEach(piece => {
            const pieceElement = playerPiecesElements[player][piece];
            pieceElement.classList.add('highlight');
        })
    }

    static unhighlightPieces() {
        document.querySelectorAll('.player-piece.highlight').forEach(ele => {
            ele.classList.remove('highlight');
        }
        )
    }

    static setDiceValue(value) {
        document.querySelector('.dice-value').innerText = value;
    }
}


