// === DATA STRUCTURE & INITIAL CONTENT ===
const defaultData = {
  adminUser: "cristina.rodrigo@gmail.com",
  adminPass: "Eresimbecil1!",
  home: {
    title: "Bienvenido al Escape Misterioso",
    image: "assets/home.png",
    text: "Observa cada habitación, encuentra pistas y resuelve los acertijos para escapar."
  },
  rooms: [
    {
      id: 1,
      name: "Habitación Infantil",
      image: "assets/room1.png",
      hotspots: [
        { id: "h1-1", left: 15, top: 30, width: 10, height: 15, type: "hint", name: "Reloj", message: "Parece que el reloj está atascado en una hora exacta..." },
        { id: "h1-2", left: 50, top: 40, width: 12, height: 12, type: "hint", name: "Oso de peluche", message: "El oso de peluche tiene un parche en el ojo izquierdo." },
        { id: "h1-3", left: 75, top: 20, width: 15, height: 25, type: "item", name: "Llave Dorada", message: "¡Has encontrado una Llave Dorada escondida tras los libros!" }
      ],
      puzzle: {
        question: "No tengo piernas, pero camino todo el día. No tengo boca, pero puedo decirte cuándo debes irte a dormir. Mis dos brazos nunca se cansan de girar.",
        options: ["ventilador", "robot", "reloj", "televisión"],
        correctIndex: 2,
        hints: [
          "Vive en la pared.",
          "Tiene números del 1 al 12.",
          "Sus 'brazos' se llaman agujas."
        ]
      }
    },
    {
      id: 2,
      name: "La Cocina",
      image: "assets/room2.png",
      hotspots: [
        { id: "h2-1", left: 20, top: 50, width: 15, height: 35, type: "hint", name: "Nevera", message: "La nevera está llena de manzanas frías." },
        { id: "h2-2", left: 60, top: 60, width: 20, height: 20, type: "hint", name: "Horno", message: "El horno está apagado pero huele a pizza." },
        { id: "h2-3", left: 40, top: 35, width: 10, height: 10, type: "item", name: "Trozo de Mapa", message: "¡Has encontrado un Trozo de Mapa dentro del frutero!" }
      ],
      puzzle: {
        question: "Cuando trabajo, nadie quiere tocarme. Pero gracias a mí, la comida se vuelve deliciosa.",
        options: ["nevera", "horno", "mesa", "fregadero"],
        correctIndex: 1,
        hints: [
          "Está en la cocina.",
          "Funciona con calor.",
          "Hace pizzas y pasteles."
        ]
      }
    },
    {
      id: 3,
      name: "La Biblioteca",
      image: "assets/room3.png",
      hotspots: [
        { id: "h3-1", left: 80, top: 30, width: 15, height: 20, type: "hint", name: "Globo terráqueo", message: "El globo señala a un país muy lejano..." },
        { id: "h3-2", left: 10, top: 20, width: 40, height: 60, type: "hint", name: "Estantería", message: "Hay demasiados libros y el polvo no te deja ver bien." },
        { id: "h3-3", left: 50, top: 70, width: 10, height: 15, type: "item", name: "Lupa Antigua", message: "¡Has recogido una Lupa Antigua de la mesa iluminada!" }
      ],
      puzzle: {
        question: "No soy un planeta, pero llevo todos los planetas dibujados. Si me haces girar, puedes viajar sin moverte.",
        options: ["mapa", "globo terráqueo", "libro", "televisión"],
        correctIndex: 1,
        hints: [
          "Es redondo.",
          "Muestra continentes y océanos.",
          "Se puede girar."
        ]
      }
    },
    {
      id: 4,
      name: "El Garaje",
      image: "assets/room4.png",
      hotspots: [
        { id: "h4-1", left: 20, top: 60, width: 25, height: 30, type: "hint", name: "Bicicleta", message: "La rueda de la bici está deshinchada." },
        { id: "h4-2", left: 70, top: 40, width: 20, height: 20, type: "hint", name: "Caja de Herramientas", message: "Está oxidada y cuesta abrirla." },
        { id: "h4-3", left: 80, top: 70, width: 10, height: 15, type: "item", name: "Tuerca Gigante", message: "¡Has recogido una Tuerca Gigante del suelo!" }
      ],
      puzzle: {
        question: "No soy una boca, pero puedo abrirme y cerrarme para morder metal.",
        options: ["martillo", "cuchara", "destornillador", "llave inglesa"],
        correctIndex: 3,
        hints: [
          "Es una herramienta.",
          "Ajusta tuercas.",
          "Su tamaño puede cambiar."
        ]
      }
    }
  ]
};

// === STATE MANAGEMENT ===
let gameData = {};
let currentRoomIndex = 0; // 0 to 3 corresponds to rooms 1 to 4
let inventoryItems = [];
let interactedHotspots = [];
let puzzleFailedAttempts = 0;

function loadStorageData() {
  const local = localStorage.getItem("escapeCMSData_v2_1");
  if (local) {
    try {
      gameData = JSON.parse(local);
    } catch(e) {
      gameData = JSON.parse(JSON.stringify(defaultData));
    }
  } else {
    gameData = JSON.parse(JSON.stringify(defaultData));
  }
}

function saveCMSData(data) {
  gameData = data;
  localStorage.setItem("escapeCMSData_v2_1", JSON.stringify(data));
}

// Session (Active game state)
function saveSession() {
  sessionStorage.setItem("escapeSession_v2", JSON.stringify({
    currentRoomIndex,
    inventoryItems,
    interactedHotspots
  }));
}

function loadSession() {
  const sess = sessionStorage.getItem("escapeSession_v2");
  if (sess) {
    const parsed = JSON.parse(sess);
    currentRoomIndex = parsed.currentRoomIndex || 0;
    inventoryItems = parsed.inventoryItems || [];
    interactedHotspots = parsed.interactedHotspots || [];
    return true; // Session active
  }
  return false;
}

function clearSession() {
  sessionStorage.removeItem("escapeSession_v2");
  currentRoomIndex = 0;
  inventoryItems = [];
  interactedHotspots = [];
}

// === DOM & APP UTILS ===
const views = document.querySelectorAll('.view');
function showView(viewId) {
  views.forEach(v => { v.classList.remove('active'); v.classList.add('hidden'); });
  const target = document.getElementById('view-' + viewId);
  target.classList.remove('hidden');
  target.classList.add('active');
}

// === MAIN MENU ===
function initHome() {
  document.getElementById('home-title').innerText = gameData.home.title;
  document.getElementById('home-image').src = gameData.home.image;
  document.getElementById('home-text').innerText = gameData.home.text;
  
  const hasSession = loadSession();
  const btnStart = document.getElementById('btn-start');
  btnStart.innerText = hasSession ? "Continuar Juego" : "Iniciar Juego";
  
  showView('home');
}

document.getElementById('btn-start').addEventListener('click', () => {
  renderRoom(currentRoomIndex);
});

// === INVENTORY LOGIC ===
function updateInventoryUI() {
  const container = document.getElementById('inventory-slots');
  container.innerHTML = '';
  
  if (inventoryItems.length === 0) {
    container.innerHTML = '<div class="inv-item empty">Vacío</div>';
    return;
  }
  
  inventoryItems.forEach(item => {
    const el = document.createElement('div');
    el.className = 'inv-item';
    el.innerHTML = `🎒 ${item}`;
    container.appendChild(el);
  });
}

function giveItem(itemName) {
  if (!inventoryItems.includes(itemName)) {
    inventoryItems.push(itemName);
    updateInventoryUI();
    saveSession();
  }
}

// === ROOM RENDERING ===
function renderRoom(index) {
  const room = gameData.rooms[index];
  if (!room) return;
  
  currentRoomIndex = index;
  saveSession();
  
  document.getElementById('room-name').innerText = room.name;
  document.getElementById('room-progress').innerText = `Habitación ${index + 1} de 4`;
  document.getElementById('room-image').src = room.image;
  
  // Hide puzzle button until player is ready (optional, or leave it visible always. We'll leave it visible)
  document.getElementById('room-message-box').classList.add('hidden');
  
  // Render Hotspots
  const hwLayer = document.getElementById('hotspots-layer');
  hwLayer.innerHTML = '';
  
  room.hotspots.forEach(hs => {
    // Check if item hotspot already collected
    if (hs.type === 'item' && interactedHotspots.includes(hs.id)) {
      return; 
    }
    
    const div = document.createElement('div');
    div.className = 'hotspot';
    div.style.left = hs.left + '%';
    div.style.top = hs.top + '%';
    div.style.width = hs.width + '%';
    div.style.height = hs.height + '%';
    div.title = hs.name;
    
    div.onclick = () => handleHotspotClick(hs, div);
    hwLayer.appendChild(div);
  });
  
  updateInventoryUI();
  showView('room');
}

function handleHotspotClick(hs, element) {
  const msgBox = document.getElementById('room-message-box');
  const msgText = document.getElementById('room-message-text');
  
  msgText.innerHTML = `<strong>${hs.name}:</strong> ${hs.message}`;
  msgBox.classList.remove('hidden');
  
  if (hs.type === 'item') {
    giveItem(hs.name);
    interactedHotspots.push(hs.id);
    saveSession();
    element.classList.add('found');
  }
}

document.getElementById('btn-close-message').addEventListener('click', () => {
  document.getElementById('room-message-box').classList.add('hidden');
});

// === PUZZLE LOGIC ===
document.getElementById('btn-open-puzzle').addEventListener('click', () => {
  const room = gameData.rooms[currentRoomIndex];
  const p = room.puzzle;
  puzzleFailedAttempts = 0; // reset attempts for this puzzle open
  
  document.getElementById('puzzle-question').innerText = p.question;
  document.getElementById('puzzle-hint-box').classList.add('hidden');
  
  const optsContainer = document.getElementById('puzzle-options');
  optsContainer.innerHTML = '';
  
  p.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerText = opt;
    btn.onclick = () => attemptPuzzle(idx, btn, p.correctIndex, p.hints);
    optsContainer.appendChild(btn);
  });
  
  document.getElementById('view-puzzle').classList.remove('hidden'); // overlay shown
});

document.getElementById('btn-cancel-puzzle').addEventListener('click', () => {
  document.getElementById('view-puzzle').classList.add('hidden'); // Close overlay
});

function attemptPuzzle(selectedIdx, btnEl, correctIdx, hintsList) {
  if (selectedIdx === correctIdx) {
    // WIN Puzzle
    btnEl.classList.add('correct');
    setTimeout(() => {
      document.getElementById('view-puzzle').classList.add('hidden');
      if (currentRoomIndex === 3) { // 4th room (0,1,2,3)
        showView('final');
        clearSession();
      } else {
        showView('success');
      }
    }, 500);
  } else {
    // FAIL Logic -> disable option and show progressive hint
    btnEl.disabled = true;
    puzzleFailedAttempts++;
    
    const hintBox = document.getElementById('puzzle-hint-box');
    const hintText = document.getElementById('puzzle-hint-text');
    
    // Pick hint linearly based on failures (1 fail = hint 1, 2 = hint 2...)
    let hintToShow = hintsList[Math.min(puzzleFailedAttempts - 1, hintsList.length - 1)];
    if(!hintToShow) hintToShow = "Sigue intentándolo...";
    
    hintText.innerText = hintToShow;
    hintBox.classList.remove('hidden');
  }
}

// Result Screens
document.getElementById('btn-next-room').addEventListener('click', () => {
  currentRoomIndex++;
  renderRoom(currentRoomIndex);
});

document.getElementById('btn-restart').addEventListener('click', () => { clearSession(); initHome(); });
document.getElementById('btn-home').addEventListener('click', () => { clearSession(); initHome(); });

// === ADMIN CMS ===
document.getElementById('link-admin').addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('admin-user').value = '';
  document.getElementById('admin-pass').value = '';
  document.getElementById('login-error').classList.add('hidden');
  showView('admin-login');
});

document.getElementById('btn-cancel-admin').addEventListener('click', () => { initHome(); });

document.getElementById('admin-login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const u = document.getElementById('admin-user').value.trim();
  const p = document.getElementById('admin-pass').value.trim();
  
  if (u === gameData.adminUser && p === gameData.adminPass) {
    initAdminDashboard();
  } else {
    document.getElementById('login-error').classList.remove('hidden');
  }
});

document.getElementById('btn-logout').addEventListener('click', () => { initHome(); });

function initAdminDashboard() {
  showView('admin-dashboard');
  const container = document.getElementById('admin-fields-container');
  container.innerHTML = '';
  
  // Home Config
  let html = `
    <div class="admin-section-box">
      <h3>Configuración Home</h3>
      <div class="form-group"><label>Título Home</label><input type="text" id="edit-home-title" value="${gameData.home.title}"></div>
      <div class="form-group"><label>Ruta/Url Imagen Home</label><input type="text" id="edit-home-img" value="${gameData.home.image}"></div>
      <div class="form-group"><label>Texto Bienvenida</label><textarea id="edit-home-text" rows="3">${gameData.home.text}</textarea></div>
    </div>
  `;

  // Rooms Config
  gameData.rooms.forEach((r, idx) => {
    html += `
      <div class="admin-section-box" style="border-left-color: ${['#3498db', '#e67e22', '#8e44ad', '#7f8c8d'][idx]}">
        <h3>Habitación ${idx + 1}: <input type="text" id="edit-r${idx}-name" value="${r.name}" style="display:inline; width:200px; padding:0.4rem;"></h3>
        <div class="form-group"><label>Ruta/Url Imagen Fondo</label><input type="text" id="edit-r${idx}-img" value="${r.image}"></div>
        
        <h4 style="color:#1dd1a1; margin-top:1rem; margin-bottom:0.5rem">Acertijo Final</h4>
        <div class="form-group"><label>Pregunta</label><textarea id="edit-r${idx}-q" rows="2">${r.puzzle.question}</textarea></div>
        <div class="form-group"><label>4 Respuestas (separadas por '|')</label><input type="text" id="edit-r${idx}-opts" value="${r.puzzle.options.join('|')}"></div>
        <div class="form-group"><label>Índice Correcto (0-3)</label><input type="number" min="0" max="3" id="edit-r${idx}-correct" value="${r.puzzle.correctIndex}"></div>
        <div class="form-group"><label>3 Pistas Progresivas (separadas por '|')</label><input type="text" id="edit-r${idx}-hints" value="${r.puzzle.hints.join('|')}"></div>
      </div>
    `;
  });
  
  container.innerHTML = html;
}

document.getElementById('dashboard-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const newData = JSON.parse(JSON.stringify(gameData));
  
  // Update home
  newData.home.title = document.getElementById('edit-home-title').value;
  newData.home.image = document.getElementById('edit-home-img').value;
  newData.home.text = document.getElementById('edit-home-text').value;
  
  // Update rooms
  newData.rooms.forEach((r, idx) => {
    r.name = document.getElementById(`edit-r${idx}-name`).value;
    r.image = document.getElementById(`edit-r${idx}-img`).value;
    
    r.puzzle.question = document.getElementById(`edit-r${idx}-q`).value;
    const optsStr = document.getElementById(`edit-r${idx}-opts`).value;
    r.puzzle.options = optsStr.split('|').map(s=>s.trim());
    r.puzzle.correctIndex = parseInt(document.getElementById(`edit-r${idx}-correct`).value, 10);
    const hintsStr = document.getElementById(`edit-r${idx}-hints`).value;
    r.puzzle.hints = hintsStr.split('|').map(s=>s.trim());
  });
  
  saveCMSData(newData);
  
  const msg = document.getElementById('save-msg');
  msg.classList.remove('hidden');
  setTimeout(() => msg.classList.add('hidden'), 3500);
});

// START APP
window.onload = () => {
  loadStorageData();
  initHome();
};
