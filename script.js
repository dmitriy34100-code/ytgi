const BOARD_SIZE = 8;
let score = 0;
let grid = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));

// Определение фигур (координаты блоков относительно центра)
const SHAPES = [
    [[0,0], [0,1], [1,0], [1,1]], // Квадрат
    [[0,0], [0,1], [0,2]],         // Линия 3
    [[0,0], [1,0], [2,0]],         // Вертикаль 3
    [[0,0], [1,0], [1,1]],         // L-образная
    [[0,0]]                        // Точка
];

document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');
    initGame();
});

function initGame() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.r = r;
            cell.dataset.c = c;
            boardEl.appendChild(cell);
        }
    }
    generateNewShapes();
}

function generateNewShapes() {
    const container = document.getElementById('shapes-container');
    container.innerHTML = '';
    
    for (let i = 0; i < 3; i++) {
        const shapeData = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        const shapeEl = createShapeElement(shapeData);
        container.appendChild(shapeEl);
    }
}

function createShapeElement(shapeData) {
    const wrapper = document.createElement('div');
    wrapper.className = 'shape-preview';
    wrapper.draggable = true;

    // Находим размеры фигуры для сетки
    const maxR = Math.max(...shapeData.map(p => p[0]));
    const maxC = Math.max(...shapeData.map(p => p[1]));
    
    wrapper.style.gridTemplateRows = `repeat(${maxR + 1}, 25px)`;
    wrapper.style.gridTemplateColumns = `repeat(${maxC + 1}, 25px)`;

    shapeData.forEach(([r, c]) => {
        const block = document.createElement('div');
        block.style.gridRowStart = r + 1;
        block.style.gridColumnStart = c + 1;
        block.style.background = 'var(--accent)';
        block.style.borderRadius = '4px';
        wrapper.appendChild(block);
    });

    wrapper.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('shape', JSON.stringify(shapeData));
        wrapper.style.opacity = '0.5';
    });

    wrapper.addEventListener('dragend', () => {
        wrapper.style.opacity = '1';
    });

    return wrapper;
}

// Обработка перетаскивания на игровое поле
const board = document.getElementById('board');

board.addEventListener('dragover', (e) => e.preventDefault());

board.addEventListener('drop', (e) => {
    e.preventDefault();
    const shapeData = JSON.parse(e.dataTransfer.getData('shape'));
    const target = e.target;
    
    if (!target.classList.contains('cell')) return;
    
    const startR = parseInt(target.dataset.r);
    const startC = parseInt(target.dataset.c);

    if (canPlace(shapeData, startR, startC)) {
        placeShape(shapeData, startR, startC);
        checkLines();
        
        // Удаляем использованную фигуру
        const dragged = document.querySelector('.shape-preview[style*="opacity: 0.5"]');
        if (dragged) dragged.remove();
        
        // Если фигур больше нет, создаем новые
        if (document.getElementById('shapes-container').children.length === 0) {
            generateNewShapes();
        }
    }
});

function canPlace(shape, startR, startC) {
    return shape.every(([dr, dc]) => {
        const r = startR + dr;
        const c = startC + dc;
        return r < BOARD_SIZE && c < BOARD_SIZE && grid[r][c] === 0;
    });
}

function placeShape(shape, startR, startC) {
    shape.forEach(([dr, dc]) => {
        const r = startR + dr;
        const c = startC + dc;
        grid[r][c] = 1;
        const cell = document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
        cell.classList.add('filled');
    });
}

function checkLines() {
    let linesToRemove = { r: [], c: [] };

    // Проверка рядов
    for (let r = 0; r < BOARD_SIZE; r++) {
        if (grid[r].every(v => v === 1)) linesToRemove.r.push(r);
    }
    // Проверка колонок
    for (let c = 0; c < BOARD_SIZE; c++) {
        if (grid.every(r => r[c] === 1)) linesToRemove.c.push(c);
    }

    linesToRemove.r.forEach(r => {
        grid[r] = Array(BOARD_SIZE).fill(0);
        document.querySelectorAll(`.cell[data-r="${r}"]`).forEach(el => el.classList.remove('filled'));
        score += 10;
    });

    linesToRemove.c.forEach(c => {
        for(let r=0; r<BOARD_SIZE; r++) grid[r][c] = 0;
        document.querySelectorAll(`.cell[data-c="${c}"]`).forEach(el => el.classList.remove('filled'));
        score += 10;
    });

    document.getElementById('score').innerText = score;
}
