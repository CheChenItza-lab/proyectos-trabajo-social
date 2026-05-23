import { secretWords, validWords } from './dictionary.js';

const WORD_LENGTH = 8;
const MAX_ROWS = 6;

console.log('Palabras secretas:', secretWords);
console.log('Palabras válidas:', validWords);

const state = {
  secret: secretWords[Math.floor(Math.random() * secretWords.length)].toLowerCase(),
  grid: Array(MAX_ROWS)
    .fill()
    .map(() => Array(WORD_LENGTH).fill('')),

  currentRow: 0,
  currentCol: 0,
};

function drawGrid(container) {
  const grid = document.createElement('div');
  grid.className = 'grid';

  for (let i = 0; i < MAX_ROWS; i++) {
    for (let j = 0; j < WORD_LENGTH; j++) {
      drawBox(grid, i, j);
    }
  }

  container.appendChild(grid);
}

function updateGrid() {
  for (let i = 0; i < state.grid.length; i++) {
    for (let j = 0; j < state.grid[i].length; j++) {
      const box = document.getElementById(`box${i}${j}`);
      box.textContent = state.grid[i][j].toUpperCase();
    }
  }
}

function drawBox(container, row, col, letter = '') {
  const box = document.createElement('div');
  box.className = 'box';
  box.textContent = letter;
  box.id = `box${row}${col}`;

  container.appendChild(box);
  return box;
}

function registerKeyboardEvents() {
  document.body.onkeydown = (e) => {
    handleKeyPress(e.key);
  };
}

function handleKeyPress(key) {
  key = key.toLowerCase();
  if (key === 'enter') {
    if (state.currentCol === WORD_LENGTH) {
      const word = getCurrentWord();
      if (isWordValid(word)) {
        revealWord(word);
        const isWinner =
          word === state.secret;
        const isGameOver =
          state.currentRow === MAX_ROWS - 1;
        if (isWinner) {
          alert('¡Ganaste!');
          return;
        }
        if (isGameOver) {
          alert(
            `Perdiste. La palabra era ${state.secret}`
          );
          return;
        }
        state.currentRow++;
        state.currentCol = 0;
      } else {
        alert(
          'No se encuentra en el diccionario.'
        );
      }
    }
  }
  if (key === 'backspace') {
    removeLetter();
  }
  if (isLetter(key)) {
    addLetter(key);
  }
  updateGrid();
}

function getCurrentWord() {
  return state.grid[state.currentRow].reduce((prev, curr) => prev + curr);
}

function isWordValid(word) {
  return validWords.includes(word.toLowerCase());
}

function getNumOfOccurrencesInWord(word, letter) {
  let result = 0;
  for (let i = 0; i < word.length; i++) {
    if (word[i] === letter) {
      result++;
    }
  }
  return result;
}

function getPositionOfOccurrence(word, letter, position) {
  let result = 0;
  for (let i = 0; i <= position; i++) {
    if (word[i] === letter) {
      result++;
    }
  }
  return result;
}

function revealWord(guess) {
  const row = state.currentRow;
  const animation_duration = 500; // ms

  for (let i = 0; i < WORD_LENGTH; i++) {
    const box = document.getElementById(`box${row}${i}`);
    const letter = guess[i];
    const numOfOccurrencesSecret = getNumOfOccurrencesInWord(
      state.secret,
      letter
    );
    const numOfOccurrencesGuess = getNumOfOccurrencesInWord(guess, letter);
    const letterPosition = getPositionOfOccurrence(guess, letter, i);

    setTimeout(() => {
      if (
        numOfOccurrencesGuess > numOfOccurrencesSecret &&
        letterPosition > numOfOccurrencesSecret
      ) {
        box.classList.add('empty');
      } else {
        if (letter === state.secret[i]) {
          box.classList.add('right');
        } else if (state.secret.includes(letter)) {
          box.classList.add('wrong');
        } else {
          box.classList.add('empty');
        }
      }
    }, ((i + 1) * animation_duration) / 2);

    box.classList.add('animated');
    box.style.animationDelay = `${(i * animation_duration) / 2}ms`;
  }

  const isWinner = state.secret === guess;
  const isGameOver = state.currentRow === MAX_ROWS - 1;

  setTimeout(() => {
    if (isWinner) {
      alert('Felicidades!');
    } else if (isGameOver) {
      alert(`Mejor suerte la próxima vez! La palabra era ${state.secret}.`);
    }
  }, 3 * animation_duration);
}

function isLetter(key) {
  return key.length === 1 && key.match(/[a-z]/i);
}

function restartGame(){
    location.reload();
}

function addLetter(letter) {
  if (state.currentCol === WORD_LENGTH) return;
  state.grid[state.currentRow][state.currentCol] = letter;
  state.currentCol++;
}

function removeLetter() {
  if (state.currentCol === 0) return;
  state.grid[state.currentRow][state.currentCol - 1] = '';
  state.currentCol--;
}

function drawKeyboard(container) {
  const keyboard = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],

    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],

    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
  ];
  const keyboardContainer =
    document.createElement('div');
  keyboardContainer.className = 'keyboard';
  keyboard.forEach((row) => {
    const rowElement =
      document.createElement('div');
    rowElement.className =
      'keyboard-row';
    row.forEach((key) => {
      const button =
      document.createElement('button');
      button.textContent = key;
      button.className =
        'keyboard-button';
      let keyValue = key;
      if (key === '⌫') {
        keyValue = 'Backspace';
      }
      button.onclick = () => {
        handleKeyPress(keyValue);
      };
      if (
        key === 'ENTER' ||
        key === '⌫'
      ) {
        button.classList.add(
          'large-key'
        );
      }
      rowElement.appendChild(button);
    });
    keyboardContainer.appendChild(
      rowElement
    );
  });
  container.appendChild(
    keyboardContainer
  );
}

function startup() {
  const game = document.getElementById('game');
  drawGrid(game);
  const keyboard =
  document.getElementById(
    'keyboard-container'
  );

  drawKeyboard(keyboard);

  document.documentElement.style.setProperty(
  '--word-length',
  WORD_LENGTH
);
    const restartButton =
    document.getElementById('restart-button');
    restartButton.addEventListener(
    'click',
    restartGame
);
  registerKeyboardEvents();
}
startup();