/**
 * UI Interaction Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const core = new SudokuCore();
    let currentPuzzle = null;
    let userGrid = [];
    let mistakes = 0;
    let totalPoints = 0;
    let isSolved = false;
    let solutionVisible = false;
    let gameCount = 1;

    // DOM Elements
    const gridEl = document.getElementById('sudoku-grid');
    const difficultySelect = document.getElementById('difficulty-select');
    const newGameBtn = document.getElementById('new-game-btn');
    const showSolutionBtn = document.getElementById('show-solution-btn');
    const pointsDisplay = document.getElementById('points-display');
    const mistakesDisplay = document.getElementById('mistakes-display');
    const winOverlay = document.getElementById('win-overlay');
    const earnedPointsDisplay = document.getElementById('earned-points');
    const closeOverlayBtn = document.getElementById('close-overlay-btn');
    const gameCounterDisplay = document.getElementById('game-counter');

    // Initialize
    function init() {
        newGame();

        newGameBtn.addEventListener('click', () => {
            if (confirm('Start a new game? Current progress will be lost.')) {
                gameCount++;
                newGame();
            }
        });

        showSolutionBtn.addEventListener('click', toggleSolution);

        closeOverlayBtn.addEventListener('click', () => {
            winOverlay.classList.add('hidden');
        });

        // Add keyboard navigation support later if needed, 
        // relying on default tab index for now but custom arrow keys would be better.
        document.addEventListener('keydown', handleGlobalKeys);
    }

    function newGame() {
        const difficulty = difficultySelect.value;
        currentPuzzle = core.generatePuzzle(difficulty);
        userGrid = JSON.parse(JSON.stringify(currentPuzzle.initial));
        mistakes = 0;
        isSolved = false;
        solutionVisible = false;
        showSolutionBtn.textContent = 'Show Solution';

        renderGrid();
        updateStats();
        gameCounterDisplay.textContent = `#${gameCount}`;
        winOverlay.classList.add('hidden');
    }

    function renderGrid() {
        gridEl.innerHTML = '';

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('input');
                cell.type = 'text'; // or number
                cell.inputMode = 'numeric'; // Show number pad on mobile
                cell.maxLength = 1;
                cell.className = 'cell';
                cell.dataset.row = r;
                cell.dataset.col = c;

                // Add border classes for 3x3 visual
                if ((c + 1) % 3 === 0 && c !== 8) cell.classList.add('b-right');
                if ((r + 1) % 3 === 0 && r !== 8) cell.classList.add('b-bottom');

                const val = currentPuzzle.initial[r][c];
                if (val !== 0) {
                    cell.value = val;
                    cell.readOnly = true;
                    cell.classList.add('locked');
                } else {
                    // Initialize with user's current input if any (re-render case)
                    const userVal = userGrid[r][c];
                    if (userVal !== 0) cell.value = userVal;

                    cell.classList.add('editable');
                    cell.addEventListener('input', handleInput);
                    cell.addEventListener('focus', handleFocus);
                    cell.addEventListener('keydown', handleCellKeydown);
                }

                gridEl.appendChild(cell);
            }
        }
    }

    function handleInput(e) {
        if (isSolved || solutionVisible) return; // Prevent edits if done or showing solution

        const cell = e.target;
        const val = cell.value;
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);

        // Clear invalid chars
        if (!/^[1-9]$/.test(val)) {
            cell.value = '';
            userGrid[r][c] = 0;
            cell.classList.remove('error');
            updateStats(); // Update mistakes count if we track clearing as not a mistake
            return;
        }

        const num = parseInt(val);

        // Check validity against solution immediately? 
        // Or check validity against rules?
        // Requirement says: "Highlight conflicts in row/col/box"
        // Let's check rule validity first.

        // Temporarily set to 0 to check if *other* cells conflict
        userGrid[r][c] = 0;
        const isValidMove = core.isValid(userGrid, r, c, num);
        userGrid[r][c] = num; // Set it back

        if (!isValidMove) {
            cell.classList.add('error');
            mistakes++;
        } else {
            cell.classList.remove('error');

            // Check if it matches SOLUTION for "mistakes" tracking?
            // Usually sudoku apps count a mistake if it doesn't match the solution.
            // But the prompt says "Show invalid inputs clearly (highlight conflicts)".
            // Let's stick to conflict highlighting.

            // Check win condition
            checkWin();
        }

        updateStats();
    }

    function checkWin() {
        // 1. Grid must be full
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (userGrid[r][c] === 0) return;
            }
        }

        // 2. Grid must be valid (we can just compare with solution)
        let correct = true;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (userGrid[r][c] !== currentPuzzle.solution[r][c]) {
                    correct = false;
                    // Highlight this specific error?
                    const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
                    if (cell) cell.classList.add('error');
                }
            }
        }

        if (correct && !isSolved) {
            isSolved = true;
            // Award points
            const pointsStart = currentPuzzle.points;
            // Maybe deduct for mistakes? The prompt doesn't specify deduction, only "Award points based on difficulty".
            // "Prevent double-awarding".
            totalPoints += pointsStart;
            earnedPointsDisplay.textContent = pointsStart;
            winOverlay.classList.remove('hidden');
            updateStats();

            // Lock all cells
            const cells = document.querySelectorAll('.cell');
            cells.forEach(c => c.readOnly = true);
        }
    }

    function toggleSolution() {
        if (solutionVisible) {
            // Hide solution (restore user grid)
            solutionVisible = false;
            showSolutionBtn.textContent = 'Show Solution';
            resetGridToUser();
        } else {
            // Show solution
            solutionVisible = true;
            showSolutionBtn.textContent = 'Hide Solution';
            showFullSolution();
        }
    }

    function showFullSolution() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            const r = parseInt(cell.dataset.row);
            const c = parseInt(cell.dataset.col);
            cell.value = currentPuzzle.solution[r][c];
            // Visual distinction
            if (currentPuzzle.initial[r][c] === 0) {
                cell.style.color = '#2da44e'; // A distinct color for solution
            }
        });
    }

    function resetGridToUser() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            const r = parseInt(cell.dataset.row);
            const c = parseInt(cell.dataset.col);
            const val = userGrid[r][c];
            cell.value = val === 0 ? '' : val;

            // Restore styles
            if (currentPuzzle.initial[r][c] === 0) {
                cell.style.color = ''; // Reset to class style
                cell.classList.remove('error'); // Clear old errors visually until re-checked?
                // Re-validate to show errors if they still exist
                if (val !== 0) {
                    userGrid[r][c] = 0;
                    if (!core.isValid(userGrid, r, c, val)) {
                        cell.classList.add('error');
                    }
                    userGrid[r][c] = val;
                }
            }
        });
    }

    function updateStats() {
        pointsDisplay.textContent = totalPoints;
        mistakesDisplay.textContent = mistakes;
    }

    function handleFocus(e) {
        // Highlight logic for row/col/box could go here
    }

    // Keyboard navigation helper
    function handleCellKeydown(e) {
        const r = parseInt(e.target.dataset.row);
        const c = parseInt(e.target.dataset.col);

        let newR = r;
        let newC = c;

        if (e.key === 'ArrowUp') newR = Math.max(0, r - 1);
        if (e.key === 'ArrowDown') newR = Math.min(8, r + 1);
        if (e.key === 'ArrowLeft') newC = Math.max(0, c - 1);
        if (e.key === 'ArrowRight') newC = Math.min(8, c + 1);

        if (newR !== r || newC !== c) {
            e.preventDefault();
            const nextCell = document.querySelector(`.cell[data-row="${newR}"][data-col="${newC}"]`);
            if (nextCell) nextCell.focus();
        }
    }

    function handleGlobalKeys(e) {
        // Optional: Shortcuts
    }

    init();
});
