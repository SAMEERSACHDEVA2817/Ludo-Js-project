import { UI } from './UI.js';
import { BASE_POSITIONS, HOME_ENTRANCE, HOME_POSITIONS, PLAYERS, SAFE_POSITIONS, START_POSITIONS, STATE, TURNING_POINTS } from './constants.js';

export class Ludo {
    currentPositions = {
        P1: [],
        P2: [],
        P3: [],
        P4: []
    }

    _diceValue;
    get diceValue() {
        return this._diceValue;
    }
    set diceValue(value) {
        this._diceValue = value;
        UI.setDiceValue(value);
    }

    _turn;
    get turn() {
        return this._turn;
    }
    set turn(value) {
        this._turn = value;
        UI.setTurn(value);
    }

    _state;
    get state() {
        return this._state;
    }
    set state(value) {
        this._state = value;

        if (value === STATE.DICE_NOT_ROLLED) {
            UI.enableDice();
            UI.unhighlightPieces();
        } else {
            UI.disableDice();
        }
    }

    constructor() {
        console.log('Hello World! Lets play Ludo!');
        this.listenDiceClick();
        this.listenResetClick();
        this.listenPieceClick();
        this.resetGame();
    }

    listenDiceClick() {
        UI.listenDiceClick(this.onDiceClick.bind(this));
    }

    onDiceClick() {
        console.log('dice clicked');
        // dice must produce 1–6
        this.diceValue = Math.floor(Math.random() * 6) + 1;
        this.state = STATE.DICE_ROLLED;

        this.checkForEligiblePiece();
    }

    checkForEligiblePiece() {
        const player = PLAYERS[this.turn];
        const eligiblePieces = this.getEligiblePieces(player);
        if (eligiblePieces.length > 0) {
            UI.highlightPieces(player, eligiblePieces);
        } else {
            this.incrementTurn();
        }
    }

    // support 4 players with proper rotation (0→1→2→3→0)
    incrementTurn() {
        this.turn = (this.turn + 1) % PLAYERS.length;
        this.state = STATE.DICE_NOT_ROLLED;
    }

    getEligiblePieces(player) {
        return [0, 1, 2, 3].filter(piece => {
            const currentPosition = this.currentPositions[player][piece];

            // Piece already home — not eligible
            if (currentPosition === HOME_POSITIONS[player]) {
                return false;
            }

            // Piece on base — only eligible if dice is 6
            if (BASE_POSITIONS[player].includes(currentPosition) && this.diceValue !== 6) {
                return false;
            }

            // piece in home entrance — not eligible if it would overshoot home
            if (HOME_ENTRANCE[player].includes(currentPosition)) {
                const stepsToHome = HOME_POSITIONS[player] - currentPosition;
                if (this.diceValue > stepsToHome) {
                    return false;
                }
            }

            return true;
        });
    }

    listenResetClick() {
        UI.listenResetClick(this.resetGame.bind(this));
    }

    resetGame() {
        console.log('game is reset');
        this.currentPositions = structuredClone(BASE_POSITIONS);

        PLAYERS.forEach(player => {
            [0, 1, 2, 3].forEach(piece => {
                this.setPiecePosition(player, piece, this.currentPositions[player][piece]);
            });
        });

        this.turn = 0;
        this.state = STATE.DICE_NOT_ROLLED;
        document.querySelector('.dice-value').textContent=" ";
    }

    listenPieceClick() {
        UI.listenPieceClick(this.onPieceClick.bind(this));
    }

    onPieceClick(event) {
        const target = event.target;
        if (!target.classList.contains('player-piece')) {
            return;
        }
        console.log('piece clicked');

        const player = target.getAttribute('player-id');
        const piece = parseInt(target.getAttribute('piece'));
        this.handlePieceClick(player, piece);
    }

    handlePieceClick(player, piece) {
        console.log(player, piece);

        // Only the active player's pieces can be clicked
        if (player !== PLAYERS[this.turn]) {
            return;
        }

        // Only highlighted (eligible) pieces can be clicked
        const pieceElement = document.querySelector(`[player-id="${player}"].player-piece[piece="${piece}"]`);
        if (!pieceElement || !pieceElement.classList.contains('highlight')) {
            return;
        }

        const currentPosition = this.currentPositions[player][piece];

        if (BASE_POSITIONS[player].includes(currentPosition)) {
            // Move piece from base to start position
            this.setPiecePosition(player, piece, START_POSITIONS[player]);
            UI.unhighlightPieces();
            // Rolling a 6 to leave base counts — check for win, kill, then give bonus turn
            const isKill = this.checkForKill(player, piece);
            if (isKill || this.diceValue === 6) {
                this.state = STATE.DICE_NOT_ROLLED;
            } else {
                this.incrementTurn();
            }
            return;
        }

        UI.unhighlightPieces();
        this.movePiece(player, piece, this.diceValue);
    }

    setPiecePosition(player, piece, newPosition) {
        this.currentPositions[player][piece] = newPosition;
        UI.setPiecePosition(player, piece, newPosition);
    }

    movePiece(player, piece, moveBy) {
        const interval = setInterval(() => {
            this.incrementPiecePosition(player, piece);
            moveBy--;

            if (moveBy === 0) {
                clearInterval(interval);

                if (this.hasPlayerWon(player)) {
                    alert(`Player ${player} has won! 🎉`);
                    this.resetGame();
                    return;
                }

                const isKill = this.checkForKill(player, piece);

                // Bonus turn on kill or rolling a 6
                if (isKill || this.diceValue === 6) {
                    this.state = STATE.DICE_NOT_ROLLED;
                    return;
                }

                this.incrementTurn();
            }
        }, 300);
    }

    checkForKill(player, piece) {
        const currentPosition = this.currentPositions[player][piece];

        // Safe squares cannot have kills
        if (SAFE_POSITIONS.includes(currentPosition)) {
            return false;
        }

        let kill = false;

        PLAYERS.forEach(opponent => {
            if (opponent === player) return;

            [0, 1, 2, 3].forEach(opponentPiece => {
                const opponentPosition = this.currentPositions[opponent][opponentPiece];

                if (currentPosition === opponentPosition) {
                    // Send opponent piece back to its base
                    this.setPiecePosition(opponent, opponentPiece, BASE_POSITIONS[opponent][opponentPiece]);
                    kill = true;
                }
            });
        });

        return kill;
    }

    hasPlayerWon(player) {
        return [0, 1, 2, 3].every(piece => this.currentPositions[player][piece] === HOME_POSITIONS[player]);
    }

    incrementPiecePosition(player, piece) {
        this.setPiecePosition(player, piece, this.getIncrementedPosition(player, piece));
    }

    getIncrementedPosition(player, piece) {
        const currentPosition = this.currentPositions[player][piece];

        if (currentPosition === TURNING_POINTS[player]) {
            // Enter the home-entrance lane
            return HOME_ENTRANCE[player][0];
        }

        if (currentPosition === 51) {
            // Wrap around the main track
            return 0;
        }

        return currentPosition + 1;
    }
}
