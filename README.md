# Sudoku Puzzle Generator

A responsive, single-page web application for generating and playing Sudoku. Built with clean HTML, CSS, and JavaScript, featuring a premium UI and a robust puzzle generator.

## Features

-   **Puzzle Generation**: Generates unique, valid Sudoku puzzles using a backtracking algorithm.
-   **4 Difficulty Levels**:
    -   **Easy**: For beginners (+100 points)
    -   **Medium**: For casual players (+200 points)
    -   **Hard**: For experienced solvers (+400 points)
    -   **Extreme**: For Sudoku masters (+800 points)
-   **Interactive UI**:
    -   Clean 9x9 grid with distinct 3x3 subgrids.
    -   Real-time conflict highlighting (row, column, box).
    -   Premium styling with responsive design.
-   **Game State**:
    -   **Points System**: Earn points based on difficulty.
    -   **Mistakes Tracker**: Keep track of invalid moves.
    -   **Game Counter**: Tracks how many puzzles you've played.
-   **Tools**:
    -   **Show Solution**: Toggle to reveal the complete solution if stuck.

## Technologies Used

-   **HTML5**
-   **CSS3** (Variables, Flexbox, Grid, Responsive Media Queries)
-   **JavaScript** (ES6+)

## Setup & Run

No installation required!

1.  Clone this repository:
    ```bash
    git clone https://github.com/FayezMoawad/Sudoku-Puzzle-generator.git
    ```
2.  Navigate to the project folder.
3.  Open `index.html` in any modern web browser.

## Run with Streamlit

To run this application using Streamlit:

1.  **Install requirements**:
    ```bash
    pip install -r requirements.txt
    ```

2.  **Run the app**:
    ```bash
    streamlit run streamlit_app.py
    ```

## Credits

Created by : **Fayez Mawad** using **Google Antigravity**.
