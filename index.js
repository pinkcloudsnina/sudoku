'use strict';

// main DOM objects
const overlay = document.querySelector('.overlay');
const info = document.querySelector('.information');
const lastGamesBtn = document.querySelector('.last-games-btn');
const rulesBtn = document.querySelector('.rules-btn');
const sudokuTable = document.querySelector('.sudoku-table');
const checkBtn = document.querySelector('.check-result');
const newGameBtn = document.querySelector('.new-game');
const message = document.querySelector('.message');
const selectLevel = document.querySelector('.selected');
const chooseLevelOptions = document.querySelector('.game-level-options');
const select = document.querySelector('.game-level');
const hintTop = document.querySelector('.hint-1');
const hintBottom = document.querySelector('.hint-2');

const infoMessages = {
  rules: `<p>Sudoku is a puzzle based on a small number of very simple rules:</p>
  <ul>
      <li>Every square has to contain a single number</li>
      <li>Only the numbers from 1 through to 9 can be used</li>
      <li>Each 3×3 box can only contain each number from 1 to 9 once</li>
      <li>Each horizontal row can only contain each number from 1 to 9 once</li>
  </ul>
  <p>Once the puzzle is solved, this means that every row, column, and 3×3 box will contain every
      number from 1 to 9 exactly once.</p>
  <p>In other words, no number can be repeated in any 3×3 box, row, or column.</p>`,
  win: '<h2>WIN!</h2>',
  lose: '<h2>LOSE!</h2>',
};

//add main and bottom table to the page
function init() {
  // add main table
  for (let row = 0; row < 9; row++) {
    let rowHtml = '';
    for (let col = 0; col < 9; col++) {
      rowHtml += '<td><input maxlength="1" type="text"></td>';
    }
    sudokuTable.insertAdjacentHTML('beforeend', `<tr>${rowHtml}</tr>`);
  }
  let squareNum = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      for (let smallRow = 0; smallRow < 3; smallRow++) {
        for (let col = 0; col < 3; col++) {
          let className = squareNum % 2 === 0 ? 'square-even' : 'square-odd';
          sudokuTable.rows[i * 3 + smallRow].cells[j * 3 + col].classList.add(
            className
          );
        }
      }
      squareNum++;
    }
  }
  //add separators
  for (let i = 0; i < 8; i++)
    document
      .querySelector('.separators')
      .insertAdjacentHTML(
        'beforeend',
        `<div class="${i < 4 ? 'horizontal' : 'vertical'}-separator"></div>`
      );
  // add bottom numbers
  let bottomRowHTML = '';
  for (let num = 1; num <= 9; num++)
    bottomRowHTML += `<td class="number" data-number="${num}">${num}</td>`;
  document
    .querySelector('.numbers-to-choose tr')
    .insertAdjacentHTML('beforeend', bottomRowHTML);
}

init();

// hints
function hideHints() {
  overlay.style.animation = 'fade-out 1s forwards';
  info.style.animation = 'fade-out 1s forwards';
  hintTop.style.animation = 'fade-out 1s forwards';
  hintBottom.style.animation = 'fade-out 1s forwards';
  rulesBtn.classList.remove('close');
  setTimeout(() => {
    info.textContent = '';
    overlay.style.display = 'none';
    info.style.display = 'none';
    hintTop.style.display = 'none';
    hintBottom.style.display = 'none';
  }, 1000);
}

function showHints() {
  info.textContent = '';
  info.insertAdjacentHTML('beforeend', infoMessages.rules);
  info.style.animation = 'fade-in 1s forwards';
  info.style.display = 'flex';
  overlay.style.animation = 'fade-in 1s forwards';
  overlay.style.display = 'block';
  hintTop.style.animation = 'fade-in 1s forwards';
  hintTop.style.display = 'block';
  hintBottom.style.animation = 'fade-in 1s forwards';
  hintBottom.style.display = 'block';
  rulesBtn.classList.add('close');
}

// local storage

function showLastGames() {
  info.textContent = '';
  info.style.animation = 'fade-in 1s forwards';
  overlay.style.animation = 'fade-in 1s forwards';
  overlay.style.display = 'block';
  getLocalStorage();
  info.style.display = 'flex';
}

function getLocalStorage() {
  let gamesListHTML = '';
  if (localStorage.getItem('sudoku10games')) {
    let storageData = localStorage.getItem('sudoku10games').split(';');
    for (let res of storageData) {
      let result = res.split(',');
      gamesListHTML += `<p class="game-result">
                          <span>#${result[0]}</span> 
                          <span>${result[1]} level</span>  
                          <span>${result[2] === 'true' ? 'lose' : 'win'}</span> 
                        </p>`;
    }
  }
  info.insertAdjacentHTML(
    'beforeend',
    `<h2>Last 10 games:</h2>
    ${gamesListHTML}`
  );
}

function setLocalStorage(level, result) {
  let gameResult = '';
  if (localStorage.getItem('sudoku10games')) {
    let storageData = localStorage.getItem('sudoku10games').split(';');
    let lastIndex =
      Number(storageData[storageData.length - 1].split(',')[0]) + 1;
    gameResult = `${lastIndex},${level},${result}`;
    if (storageData.length === 10) storageData.shift();
    localStorage.setItem(
      'sudoku10games',
      `${storageData.join(';')};${gameResult}`
    );
  } else {
    gameResult = `1,${level},${result}`;
    localStorage.setItem('sudoku10games', gameResult);
  }
}

// BASIC TABLE FUNCTIONALITY
const basicSudokuTable = [
  [1, 2, 3, 4, 5, 6, 7, 8, 9],
  [4, 5, 6, 7, 8, 9, 1, 2, 3],
  [7, 8, 9, 1, 2, 3, 4, 5, 6],
  [2, 3, 4, 5, 6, 7, 8, 9, 1],
  [5, 6, 7, 8, 9, 1, 2, 3, 4],
  [8, 9, 1, 2, 3, 4, 5, 6, 7],
  [3, 4, 5, 6, 7, 8, 9, 1, 2],
  [6, 7, 8, 9, 1, 2, 3, 4, 5],
  [9, 1, 2, 3, 4, 5, 6, 7, 8],
];

// get 1 random number
function getRandomNumber(min, max) {
  let random = Math.floor(Math.random() * (max - min));
  return random;
}

// get 2 different random numbers from (0,1,2)
function getTwoRandomNumbers() {
  let a = Math.floor(Math.random() * 3);
  let b = a;
  while (a === b) {
    b = Math.floor(Math.random() * 3);
  }
  return [a, b];
}

function clearSudokuTable() {
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      sudokuTable.rows[i].cells[j].firstElementChild.value = '';
      sudokuTable.rows[i].cells[j].firstElementChild.removeAttribute(
        'disabled'
      );
    }
  }
}

function showSudokuTable(table) {
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      sudokuTable.rows[i].cells[j].firstElementChild.value = table[i][j];
      if (table[i][j])
        sudokuTable.rows[i].cells[j].firstElementChild.disabled = true;
    }
  }
}

// table rearrangements:
const rearrangementList = [
  'transposing',
  'swapRowsBig',
  'swapColumnsBig',
  'swapRowsSmall',
  'swapColsSmall',
];

const rearrangementFunctions = {
  transposing: function (table) {
    let modifiedSudokuTable = this.copyTable(table);
    for (let i = 0; i < table.length; i++)
      for (let j = 0; j < table[i].length; j++) {
        modifiedSudokuTable[i][j] = table[j][i];
      }
    return modifiedSudokuTable;
  },
  swapRowsBig: function (table) {
    let modifiedSudokuTable = this.copyTable(table);
    let rowsToSwap = getTwoRandomNumbers();
    for (let i = 0; i < 3; i++) {
      modifiedSudokuTable[rowsToSwap[1] * 3 + i] = table[rowsToSwap[0] * 3 + i];
      modifiedSudokuTable[rowsToSwap[0] * 3 + i] = table[rowsToSwap[1] * 3 + i];
    }
    return modifiedSudokuTable;
  },
  swapColumnsBig: function (table) {
    let modifiedSudokuTable = this.copyTable(table);
    let colsToSwap = getTwoRandomNumbers();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 9; j++) {
        modifiedSudokuTable[j][colsToSwap[0] * 3 + i] =
          table[j][colsToSwap[1] * 3 + i];
        modifiedSudokuTable[j][colsToSwap[1] * 3 + i] =
          table[j][colsToSwap[0] * 3 + i];
      }
    }
    return modifiedSudokuTable;
  },
  swapRowsSmall: function (table) {
    let modifiedSudokuTable = this.copyTable(table);
    let rowBig = getRandomNumber(0, 3);
    let rowsToSwap = getTwoRandomNumbers();

    modifiedSudokuTable[rowBig * 3 + rowsToSwap[0]] =
      table[rowBig * 3 + rowsToSwap[1]];
    modifiedSudokuTable[rowBig * 3 + rowsToSwap[1]] =
      table[rowBig * 3 + rowsToSwap[0]];
    return modifiedSudokuTable;
  },
  swapColsSmall: function (table) {
    let modifiedSudokuTable = this.copyTable(table);
    let colBig = getRandomNumber(0, 3);
    let colsToSwap = getTwoRandomNumbers();
    for (let i = 0; i < 9; i++) {
      modifiedSudokuTable[i][colBig * 3 + colsToSwap[0]] =
        table[i][colBig * 3 + colsToSwap[1]];
      modifiedSudokuTable[i][colBig * 3 + colsToSwap[1]] =
        table[i][colBig * 3 + colsToSwap[0]];
    }
    return modifiedSudokuTable;
  },
  copyTable: function (table) {
    let modifiedSudokuTable = new Array(9);
    for (let i = 0; i < table.length; i++)
      modifiedSudokuTable[i] = [...table[i]];
    return modifiedSudokuTable;
  },
};

// random swap of basic table
function startNewGame() {
  clearSudokuTable();
  removeSelectionBottom();
  checkBtn.classList.remove('disabled');
  info.style.display = 'none';
  const swapChain = [];
  let modifiedSudokuTable = new Array(9);
  for (let i = 0; i < modifiedSudokuTable.length; i++)
    modifiedSudokuTable[i] = [...basicSudokuTable[i]];

  for (let i = 0; i < 20; i++) {
    swapChain.push(getRandomNumber(0, 5));
  }
  for (let idx of swapChain) {
    modifiedSudokuTable =
      rearrangementFunctions[rearrangementList[idx]](modifiedSudokuTable);
  }
  deleteCells(selectLevel.dataset.level, modifiedSudokuTable);
  showSudokuTable(modifiedSudokuTable);
}

// delete random cells
function deleteCells(level, table) {
  let delCount = 0;
  let cellsToDelete = Math.floor((81 * levelSettings[`${level}`]) / 100);
  while (delCount <= cellsToDelete) {
    let i = getRandomNumber(0, 9);
    let j = getRandomNumber(0, 9);
    if (table[i][j]) {
      table[i][j] = '';
      delCount++;
    }
  }
}

// check solution
function checkSolution() {
  let answer = new Array(9);
  for (let i = 0; i < answer.length; i++) {
    answer[i] = new Array(9);
  }

  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      answer[i][j] = Number(
        sudokuTable.rows[i].cells[j].firstElementChild.value
      );
    }
  }

  let hasError = false;

  while (hasError !== 'false') {
    // check cols
    let column = [];
    for (let col = 0; col < 9; col++) {
      column = [];
      for (let row = 0; row < 9; row++) {
        if (answer[row][col] === 0) {
          hasError = true;
          break;
        }
        column.push(answer[row][col]);
      }
      if (column.reduce((sum, current) => sum + current, 0) != 45) {
        hasError = true;
        break;
      }
    }

    // check rows
    for (let row of answer) {
      if (row.reduce((sum, current) => sum + current, 0) != 45) {
        hasError = true;
        break;
      }
    }

    // check squares
    let square = [];

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        square = [];
        for (let smallRow = 0; smallRow < 3; smallRow++) {
          for (let col = 0; col < 3; col++) {
            square.push(answer[i * 3 + smallRow][j * 3 + col]);
          }
        }
        if (square.reduce((sum, current) => sum + current, 0) != 45) {
          hasError = true;
          break;
        }
      }
    }
    break;
  }
  showResult(hasError);
}

function showResult(hasError) {
  if (!checkBtn.classList.contains('disabled')) {
    removeSelectionBottom();
    let imgUrl = '';
    let msg = '';
    info.textContent = '';
    if (hasError) {
      imgUrl = './assets/img/lose.gif';
      msg = 'Uh-oh, solution is wrong!';
      info.insertAdjacentHTML('beforeend', infoMessages.lose);
      info.style.animation = 'fade-in 1s forwards';
      info.style.display = 'flex';
    } else {
      imgUrl = './assets/img/win.gif';
      msg = 'Congrats! All correct!!';
      info.insertAdjacentHTML('beforeend', infoMessages.win);
      info.style.animation = 'fade-in 1s forwards';
      info.style.display = 'flex';
    }
    let html = `<div class="message"><span class="msg">${msg}</span><img src="${imgUrl}" alt="image"><div class="hide-message"></div></div>`;
    info.insertAdjacentHTML('beforeend', html);
    document
      .querySelector('.hide-message')
      .addEventListener('click', hideHints);
    setLocalStorage(selectLevel.dataset.level, hasError);
  }

  checkBtn.classList.add('disabled');
}

// choose levels
const levelSettings = {
  // % of cells to delete on each level
  supereasy: 2,
  easy: 40,
  medium: 60,
  hard: 80,
};

function toggleLevels() {
  if (select.classList.contains('closed')) {
    chooseLevelOptions.style.animation = 'fade-in 0.3s forwards';
    chooseLevelOptions.style.display = 'block';
    select.classList.remove('closed');
  } else {
    hideOptions();
  }
}

function chooseLevel(event) {
  let level = event.target.dataset.level;
  selectLevel.textContent = level;
  selectLevel.dataset.level = level;
  hideOptions();
  newGameBtn.click();
}

function hideOptions() {
  chooseLevelOptions.style.animation = 'fade-out 0.3s forwards';
  select.classList.add('closed');
  setTimeout(() => {
    chooseLevelOptions.style.display = 'none';
  }, 1000);
}

// BOTTOM TABLE. Choose and insert number with mouse click
const numbers = document.querySelectorAll('.number');
const cells = document.querySelectorAll('.sudoku-table td');

function toggleNumber() {
  numbers.forEach((number) => {
    if (this !== number) number.classList.remove('number-selected');
  });
  if (this.classList.contains('number-selected')) {
    this.classList.remove('number-selected');
    sudokuTable.classList.remove('click');
    sudokuTable.classList.add('type');
  } else {
    this.classList.add('number-selected');
    sudokuTable.classList.remove('type');
    sudokuTable.classList.add('click');
  }
}

function removeSelectionBottom() {
  numbers.forEach((number) => {
    number.classList.remove('number-selected');
  });
}

function clickCell() {
  if (!this.firstElementChild.hasAttribute('disabled')) {
    let numToInsert = document.querySelector('.number-selected');
    if (numToInsert) {
      this.firstElementChild.value = numToInsert.dataset.number;
    }
    removeSelectionBottom();
  }
}

// input check
function checkInput(e) {
  if (/\D/.test(e.target.value) || e.target.value === '0') e.target.value = '';
}

overlay.addEventListener('click', hideHints);
lastGamesBtn.addEventListener('click', showLastGames);
rulesBtn.addEventListener('click', showHints);
newGameBtn.addEventListener('click', startNewGame);
checkBtn.addEventListener('click', checkSolution);

selectLevel.addEventListener('click', toggleLevels);
chooseLevelOptions.addEventListener('click', chooseLevel);

numbers.forEach((number) => number.addEventListener('click', toggleNumber));
cells.forEach((cell) => cell.addEventListener('click', clickCell));

sudokuTable.addEventListener('keyup', checkInput);

newGameBtn.click();
