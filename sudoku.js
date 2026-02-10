/**
 * Sudoku Core Logic
 * Handles generation, solving, and difficulty management.
 */

const POINTS = {
    'easy': 100,
    'medium': 200,
    'hard': 400,
    'extreme': 800
};

const GIVENS_COUNT = {
    'easy': 45,    // More givens = easier
    'medium': 35,
    'hard': 30,
    'extreme': 24
};

class SudokuCore {
    constructor() {
        this.board = Array(9).fill().map(() => Array(9).fill(0));
    }

    // Initialize with zeros
    clear() {
        this.board = Array(9).fill().map(() => Array(9).fill(0));
    }

    // Check if placing num at board[row][col] is valid
    isValid(board, row, col, num) {
        // Check row and column
        for (let i = 0; i < 9; i++) {
            if (board[row][i] === num && i !== col) return false;
            if (board[i][col] === num && i !== row) return false;
        }

        // Check 3x3 box
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[startRow + i][startCol + j] === num &&
                    (startRow + i !== row || startCol + j !== col)) return false;
            }
        }

        return true;
    }

    // Solves the board using backtracking
    solve(board, countOnly = false) {
        let solutions = 0;

        const findEmpty = (b) => {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (b[r][c] === 0) return [r, c];
                }
            }
            return null;
        };

        // Recursive function for counting solutions
        // Using an arrow function here works if we don't rely on named recursion of a const 
        // before it's defined, but a named inner function is safer and clearer.
        const countHelper = (b) => {
            const emptyPos = findEmpty(b);
            if (!emptyPos) {
                solutions++;
                return;
            }

            if (solutions > 1) return; // Optimization

            const [row, col] = emptyPos;
            for (let num = 1; num <= 9; num++) {
                if (this.isValid(b, row, col, num)) {
                    b[row][col] = num;
                    countHelper(b);
                    if (solutions > 1) return;
                    b[row][col] = 0;
                }
            }
        };

        const solveHelper = (b) => {
            const emptyPos = findEmpty(b);
            if (!emptyPos) {
                return true;
            }

            const [row, col] = emptyPos;
            const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];

            // Randomize order for generation
            if (!countOnly) {
                for (let i = nums.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [nums[i], nums[j]] = [nums[j], nums[i]];
                }
            }

            for (let num of nums) {
                if (this.isValid(b, row, col, num)) {
                    b[row][col] = num;

                    if (solveHelper(b)) {
                        return true;
                    }

                    b[row][col] = 0;
                }
            }

            return false;
        };

        if (countOnly) {
            countHelper(board);
            return solutions;
        }

        return solveHelper(board);
    }

    generateSolvedGrid() {
        this.clear();
        this.solve(this.board);
        return JSON.parse(JSON.stringify(this.board)); // Return deep copy
    }

    generatePuzzle(difficulty) {
        const solution = this.generateSolvedGrid();
        const puzzle = JSON.parse(JSON.stringify(solution));

        let attempts = difficulty === 'extreme' ? 60 :
            difficulty === 'hard' ? 50 :
                difficulty === 'medium' ? 40 : 20;

        // Strategy: Remove random cells and check uniqueness
        // For better difficulty control, we should aim for specific number of givens.

        let targetGivens = GIVENS_COUNT[difficulty];
        let currentGivens = 81;

        const indices = Array.from({ length: 81 }, (_, i) => i);
        // Shuffle indices
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        for (let i = 0; i < 81; i++) {
            if (currentGivens <= targetGivens) break;

            const idx = indices[i];
            const r = Math.floor(idx / 9);
            const c = idx % 9;

            const removedVal = puzzle[r][c];
            puzzle[r][c] = 0;

            // Check uniqueness
            const puzzleCopy = JSON.parse(JSON.stringify(puzzle));
            const solutionsCount = this.solve(puzzleCopy, true);

            if (solutionsCount !== 1) {
                puzzle[r][c] = removedVal; // Put it back, not unique
            } else {
                currentGivens--;
            }
        }

        return {
            initial: puzzle,
            solution: solution,
            difficulty: difficulty,
            points: POINTS[difficulty]
        };
    }
}
