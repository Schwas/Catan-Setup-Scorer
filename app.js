const resourcePool = [
  "forest",
  "forest",
  "forest",
  "forest",
  "pasture",
  "pasture",
  "pasture",
  "pasture",
  "field",
  "field",
  "field",
  "field",
  "hill",
  "hill",
  "hill",
  "mountain",
  "mountain",
  "mountain",
  "desert",
];

const tokenPool = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];

const resourceLabels = {
  forest: "Wood",
  pasture: "Sheep",
  field: "Wheat",
  hill: "Brick",
  mountain: "Ore",
  desert: "Desert",
};

const storageKeys = {
  board: "catan-companion-board",
  history: "catan-companion-history",
  balanced: "catan-companion-balanced-on-load",
};

const boardLayout = [
  { id: 0, row: 0, col: 0, x: 23, y: 7.2, neighbors: [1, 3, 4] },
  { id: 1, row: 0, col: 1, x: 41.7, y: 7.2, neighbors: [0, 2, 4, 5] },
  { id: 2, row: 0, col: 2, x: 60.4, y: 7.2, neighbors: [1, 5, 6] },
  { id: 3, row: 1, col: 0, x: 13.7, y: 23.5, neighbors: [0, 4, 7, 8] },
  { id: 4, row: 1, col: 1, x: 32.4, y: 23.5, neighbors: [0, 1, 3, 5, 8, 9] },
  { id: 5, row: 1, col: 2, x: 51.1, y: 23.5, neighbors: [1, 2, 4, 6, 9, 10] },
  { id: 6, row: 1, col: 3, x: 69.8, y: 23.5, neighbors: [2, 5, 10, 11] },
  { id: 7, row: 2, col: 0, x: 4.4, y: 39.8, neighbors: [3, 8, 12] },
  { id: 8, row: 2, col: 1, x: 23, y: 39.8, neighbors: [3, 4, 7, 9, 12, 13] },
  { id: 9, row: 2, col: 2, x: 41.7, y: 39.8, neighbors: [4, 5, 8, 10, 13, 14] },
  { id: 10, row: 2, col: 3, x: 60.4, y: 39.8, neighbors: [5, 6, 9, 11, 14, 15] },
  { id: 11, row: 2, col: 4, x: 79.1, y: 39.8, neighbors: [6, 10, 15] },
  { id: 12, row: 3, col: 0, x: 13.7, y: 56.1, neighbors: [7, 8, 13, 16] },
  { id: 13, row: 3, col: 1, x: 32.4, y: 56.1, neighbors: [8, 9, 12, 14, 16, 17] },
  { id: 14, row: 3, col: 2, x: 51.1, y: 56.1, neighbors: [9, 10, 13, 15, 17, 18] },
  { id: 15, row: 3, col: 3, x: 69.8, y: 56.1, neighbors: [10, 11, 14, 18] },
  { id: 16, row: 4, col: 0, x: 23, y: 72.4, neighbors: [12, 13, 17] },
  { id: 17, row: 4, col: 1, x: 41.7, y: 72.4, neighbors: [13, 14, 16, 18] },
  { id: 18, row: 4, col: 2, x: 60.4, y: 72.4, neighbors: [14, 15, 17] },
];

const portLayout = [
  { id: "top-left", label: "Brick", ratio: "2:1", x: 17.5, y: 13, rotation: -32 },
  { id: "top-mid-left", label: "Any", ratio: "3:1", x: 36.2, y: 5.4, rotation: -6 },
  { id: "top-mid-right", label: "Ore", ratio: "2:1", x: 57.4, y: 5.6, rotation: 8 },
  { id: "right-upper", label: "Any", ratio: "3:1", x: 85.8, y: 29.5, rotation: 58 },
  { id: "right-lower", label: "Wood", ratio: "2:1", x: 86.4, y: 60.1, rotation: 122 },
  { id: "bottom-right", label: "Any", ratio: "3:1", x: 62.5, y: 83.7, rotation: 170 },
  { id: "bottom-mid-left", label: "Wheat", ratio: "2:1", x: 41.4, y: 86.3, rotation: 186 },
  { id: "bottom-left", label: "Sheep", ratio: "2:1", x: 15.3, y: 69.4, rotation: -121 },
  { id: "left-mid", label: "Any", ratio: "3:1", x: 8.2, y: 39.8, rotation: -90 },
];

const dom = {
  board: document.querySelector("#board"),
  tileLayer: document.querySelector("#tileLayer"),
  portRing: document.querySelector("#portRing"),
  setupMeta: document.querySelector("#setupMeta"),
  randomizeBoardBtn: document.querySelector("#randomizeBoardBtn"),
  balancedBoardBtn: document.querySelector("#balancedBoardBtn"),
  balancedOnLoad: document.querySelector("#balancedOnLoad"),
  copySetupBtn: document.querySelector("#copySetupBtn"),
  playerList: document.querySelector("#playerList"),
  addPlayerBtn: document.querySelector("#addPlayerBtn"),
  resetPlayersBtn: document.querySelector("#resetPlayersBtn"),
  saveGameBtn: document.querySelector("#saveGameBtn"),
  historyList: document.querySelector("#historyList"),
  clearHistoryBtn: document.querySelector("#clearHistoryBtn"),
  playerTemplate: document.querySelector("#playerTemplate"),
  savedGameCount: document.querySelector("#savedGameCount"),
};

let currentBoard = null;
let history = [];

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function createBoard({ balanced = false } = {}) {
  let attempts = 0;

  while (attempts < 400) {
    attempts += 1;
    const resources = shuffle(resourcePool);
    const tokens = shuffle(tokenPool);
    let tokenIndex = 0;

    const board = boardLayout.map((tile, index) => {
      const resource = resources[index];
      const number = resource === "desert" ? null : tokens[tokenIndex++];

      return {
        ...tile,
        resource,
        number,
      };
    });

    if (!balanced || isBalancedBoard(board)) {
      return {
        generatedAt: new Date().toISOString(),
        balanced,
        attempts,
        tiles: board,
      };
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    balanced,
    attempts,
    tiles: createFallbackBalancedBoard(),
  };
}

function createFallbackBalancedBoard() {
  const resources = [
    "forest",
    "field",
    "mountain",
    "hill",
    "pasture",
    "forest",
    "field",
    "desert",
    "mountain",
    "pasture",
    "hill",
    "field",
    "hill",
    "forest",
    "mountain",
    "pasture",
    "forest",
    "field",
    "pasture",
  ];

  const numbers = [10, 9, 12, 6, 4, 10, 5, null, 8, 11, 3, 8, 3, 4, 5, 9, 6, 2, 11];

  return boardLayout.map((tile, index) => ({
    ...tile,
    resource: resources[index],
    number: numbers[index],
  }));
}

function isBalancedBoard(board) {
  for (const tile of board) {
    if (tile.number !== 6 && tile.number !== 8) {
      continue;
    }

    const hasHotNeighbor = tile.neighbors.some((neighborId) => {
      const neighbor = board[neighborId];
      return neighbor.number === 6 || neighbor.number === 8;
    });

    if (hasHotNeighbor) {
      return false;
    }
  }

  return true;
}

function renderBoard(boardState) {
  currentBoard = boardState;
  dom.tileLayer.innerHTML = "";
  renderPorts();

  for (const tile of boardState.tiles) {
    const tileEl = document.createElement("article");
    tileEl.className = `hex ${tile.resource}`;
    tileEl.style.left = `${tile.x}%`;
    tileEl.style.top = `${tile.y}%`;
    tileEl.setAttribute("aria-label", `${resourceLabels[tile.resource]} ${tile.number ?? "desert"}`);

    const inner = document.createElement("div");
    inner.className = "hex-inner";

    const label = document.createElement("span");
    label.className = "hex-label";
    label.textContent = resourceLabels[tile.resource];
    inner.appendChild(label);

    if (tile.number == null) {
      const robber = document.createElement("span");
      robber.className = "robber";
      robber.textContent = "Robber";
      inner.appendChild(robber);
    } else {
      const token = document.createElement("div");
      token.className = `token ${tile.number === 6 || tile.number === 8 ? "hot" : ""}`;
      token.textContent = String(tile.number);
      inner.appendChild(token);
    }

    tileEl.appendChild(inner);
    dom.tileLayer.appendChild(tileEl);
  }

  const modeLabel = boardState.balanced ? "Balanced setup" : "Pure random setup";
  dom.setupMeta.textContent = `${modeLabel}. Generated ${new Date(boardState.generatedAt).toLocaleString()}${boardState.attempts ? ` after ${boardState.attempts} attempt${boardState.attempts === 1 ? "" : "s"}` : ""}.`;

  localStorage.setItem(storageKeys.board, JSON.stringify(boardState));
}

function renderPorts() {
  dom.portRing.innerHTML = "";

  for (const port of portLayout) {
    const portEl = document.createElement("div");
    portEl.className = "port";
    portEl.style.left = `${port.x}%`;
    portEl.style.top = `${port.y}%`;
    portEl.style.setProperty("--rotation", `${port.rotation}deg`);
    portEl.setAttribute("aria-label", `${port.label} port ${port.ratio}`);
    portEl.innerHTML = `
      <div class="port-label">${port.label}</div>
      <div class="port-ratio">${port.ratio}</div>
    `;
    dom.portRing.appendChild(portEl);
  }
}

function summarizeBoard(boardState) {
  return boardState.tiles
    .map((tile) => `${resourceLabels[tile.resource]}${tile.number ? ` ${tile.number}` : " Robber"}`)
    .join(", ");
}

function addPlayerCard(player = null) {
  const fragment = dom.playerTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".player-card");
  const nameInput = fragment.querySelector(".player-name");
  const colorSelect = fragment.querySelector(".player-color");
  const stats = fragment.querySelectorAll(".player-stat");
  const removeBtn = fragment.querySelector(".remove-player");

  const playerCount = dom.playerList.children.length + 1;
  nameInput.value = player?.name ?? `Player ${playerCount}`;
  colorSelect.value = player?.color ?? defaultColorForIndex(playerCount - 1);

  stats.forEach((input) => {
    input.value = player?.[input.dataset.stat] ?? 0;
  });

  removeBtn.addEventListener("click", () => {
    card.remove();
  });

  dom.playerList.appendChild(fragment);
}

function defaultColorForIndex(index) {
  return ["red", "blue", "white", "orange", "green", "brown"][index] ?? "red";
}

function getPlayersFromForm() {
  return [...dom.playerList.querySelectorAll(".player-card")]
    .map((card) => {
      const name = card.querySelector(".player-name").value.trim();
      const color = card.querySelector(".player-color").value;
      const statInputs = [...card.querySelectorAll(".player-stat")];
      const stats = statInputs.reduce((accumulator, input) => {
        accumulator[input.dataset.stat] = Number.parseInt(input.value || "0", 10);
        return accumulator;
      }, {});

      return {
        id: crypto.randomUUID(),
        name: name || "Unnamed Player",
        color,
        ...stats,
      };
    })
    .filter((player) => player.name.length > 0);
}

function computeWinner(players) {
  return [...players].sort((left, right) => right.points - left.points)[0] ?? null;
}

function saveGame() {
  const players = getPlayersFromForm();

  if (!players.length) {
    window.alert("Add at least one player before saving the game.");
    return;
  }

  if (!currentBoard) {
    window.alert("Generate a board before saving the game.");
    return;
  }

  const winner = computeWinner(players);
  const entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    winnerName: winner?.name ?? "No winner",
    players,
    board: currentBoard,
  };

  history.unshift(entry);
  localStorage.setItem(storageKeys.history, JSON.stringify(history));
  renderHistory();
  updateSavedGameCount();
}

function renderHistory() {
  dom.historyList.innerHTML = "";

  if (!history.length) {
    dom.historyList.innerHTML = '<p class="history-empty">No saved games yet. Finish one and it will show up here.</p>';
    return;
  }

  for (const game of history) {
    const card = document.createElement("article");
    card.className = "history-card";

    const topRow = document.createElement("div");
    topRow.className = "history-card-header";
    topRow.innerHTML = `
      <div>
        <div class="history-label">Saved</div>
        <strong>${new Date(game.createdAt).toLocaleString()}</strong>
      </div>
      <div class="history-badge">Winner: ${game.winnerName}</div>
    `;

    const summary = document.createElement("div");
    summary.className = "history-summary";
    summary.innerHTML = `
      <span><span class="history-label">Setup</span><br />${game.board.balanced ? "Balanced" : "Random"}</span>
      <span><span class="history-label">Players</span><br />${game.players.length}</span>
      <span><span class="history-label">Board</span><br />${summarizeBoardSnippet(game.board)}</span>
    `;

    const playerLines = document.createElement("div");
    playerLines.className = "history-players";

    game.players
      .slice()
      .sort((left, right) => right.points - left.points)
      .forEach((player) => {
        const playerLine = document.createElement("div");
        playerLine.className = "history-player-line";
        playerLine.innerHTML = `
          <div class="history-player-main">
            <span class="player-color-dot player-color-${player.color}"></span>
            <strong>${player.name}</strong>
          </div>
          <div class="history-player-stats">
            ${player.points} pts • ${player.roads} roads • ${player.cities} cities • ${player.houses} houses • ${player.devCards} dev cards
          </div>
        `;
        playerLines.appendChild(playerLine);
      });

    card.appendChild(topRow);
    card.appendChild(summary);
    card.appendChild(playerLines);
    dom.historyList.appendChild(card);
  }
}

function summarizeBoardSnippet(boardState) {
  return boardState.tiles
    .map((tile) => (tile.number == null ? "Desert" : tile.number))
    .join(" / ");
}

function resetPlayers() {
  dom.playerList.innerHTML = "";
  for (let index = 0; index < 4; index += 1) {
    addPlayerCard();
  }
}

async function copySetupSummary() {
  if (!currentBoard) {
    return;
  }

  const text = summarizeBoard(currentBoard);
  try {
    await navigator.clipboard.writeText(text);
    dom.copySetupBtn.textContent = "Copied";
    window.setTimeout(() => {
      dom.copySetupBtn.textContent = "Copy Setup Summary";
    }, 1400);
  } catch (error) {
    window.alert("Clipboard access failed, but the setup is still visible on screen.");
  }
}

function updateSavedGameCount() {
  dom.savedGameCount.textContent = String(history.length);
}

function clearHistory() {
  const confirmed = window.confirm("Clear every saved game in this browser?");
  if (!confirmed) {
    return;
  }

  history = [];
  localStorage.removeItem(storageKeys.history);
  renderHistory();
  updateSavedGameCount();
}

function loadSavedState() {
  const savedHistory = localStorage.getItem(storageKeys.history);
  history = savedHistory ? JSON.parse(savedHistory) : [];

  const storedBalancedPreference = localStorage.getItem(storageKeys.balanced);
  dom.balancedOnLoad.checked = storedBalancedPreference == null ? true : storedBalancedPreference === "true";

  const savedBoard = localStorage.getItem(storageKeys.board);
  if (savedBoard) {
    renderBoard(JSON.parse(savedBoard));
  } else {
    renderBoard(createBoard({ balanced: dom.balancedOnLoad.checked }));
  }

  updateSavedGameCount();
  renderHistory();
  resetPlayers();
}

dom.randomizeBoardBtn.addEventListener("click", () => {
  renderBoard(createBoard({ balanced: false }));
});

dom.balancedBoardBtn.addEventListener("click", () => {
  renderBoard(createBoard({ balanced: true }));
});

dom.balancedOnLoad.addEventListener("change", (event) => {
  localStorage.setItem(storageKeys.balanced, String(event.target.checked));
});

dom.copySetupBtn.addEventListener("click", copySetupSummary);
dom.addPlayerBtn.addEventListener("click", () => addPlayerCard());
dom.resetPlayersBtn.addEventListener("click", resetPlayers);
dom.saveGameBtn.addEventListener("click", saveGame);
dom.clearHistoryBtn.addEventListener("click", clearHistory);

loadSavedState();
