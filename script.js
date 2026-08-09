document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Game Catalog Data ---
  const games = [
    { id: 1, title: 'Bloxd.io', cat: 'Action', badge: 'Top', span: 'span-2x2', bg: 'linear-gradient(135deg, #11998e, #38ef7d)', emoji: '🧱' },
    { id: 2, title: 'Stick War Arena', cat: 'Action', badge: 'Hot', span: 'span-2x1', bg: 'linear-gradient(135deg, #2b5876, #4e4376)', emoji: '⚔️' },
    { id: 3, title: 'Racing Limits', cat: 'Driving', badge: 'Top', span: 'span-2x2', bg: 'linear-gradient(135deg, #ff416c, #8a2387)', emoji: '🏎️' },
    { id: 4, title: 'MiniBlox', cat: 'Adventure', badge: 'Top', span: 'span-1x1', bg: 'linear-gradient(135deg, #4568dc, #b06ab3)', emoji: '⛏️' },
    { id: 5, title: 'SkillWars', cat: 'Shooting', badge: 'Hot', span: 'span-1x1', bg: 'linear-gradient(135deg, #000000, #434343)', emoji: '🎯' },
    { id: 6, title: 'Tennis Blitz', cat: 'Sports', badge: 'Original', span: '', bg: 'linear-gradient(135deg, #11998e, #38ef7d)', emoji: '🎾' },
    { id: 7, title: 'Iron Legion', cat: 'Shooting', badge: 'Updated', span: '', bg: 'linear-gradient(135deg, #cb2d3e, #ef473a)', emoji: '🪖' },
    { id: 8, title: 'All Out Zombie', cat: 'Action', badge: 'Top', span: '', bg: 'linear-gradient(135deg, #141e30, #243b55)', emoji: '🧟' },
    { id: 9, title: 'Digging Simulator', cat: 'Adventure', badge: 'Updated', span: '', bg: 'linear-gradient(135deg, #f857a6, #ff5858)', emoji: '⛏️' },
    { id: 10, title: 'Traffic Architect', cat: 'Puzzle', badge: 'Updated', span: '', bg: 'linear-gradient(135deg, #1a2a6c, #b21f1f)', emoji: '🚦' },
    { id: 11, title: 'Clean Backrooms', cat: 'Adventure', badge: 'Top', span: '', bg: 'linear-gradient(135deg, #2c3e50, #000000)', emoji: '🟨' },
    { id: 12, title: 'Idle Zombie Wave', cat: 'Action', badge: 'Top', span: '', bg: 'linear-gradient(135deg, #4776e6, #8e54e9)', emoji: '🧟' }
  ];

  // Helper to build HTML for cards
  function createCard(g) {
    return `
      <article class="game-card ${g.span || ''}" data-title="${g.title}" data-cat="${g.cat}">
        <div class="card-bg" style="background:${g.bg}">
          <span>${g.emoji}</span>
        </div>
        ${g.badge ? `<div class="badge-overlay"><i class="fa-solid fa-crown"></i> ${g.badge}</div>` : ''}
        <div class="card-info">
          <div class="card-title">${g.title}</div>
        </div>
      </article>`;
  }

  // Render Grids
  const topGrid = document.getElementById('topGamesGrid');
  const featGrid = document.getElementById('featuredGrid');
  const newGrid = document.getElementById('newGrid');

  if (topGrid) topGrid.innerHTML = games.slice(0, 5).map(createCard).join('');
  if (featGrid) featGrid.innerHTML = games.slice(5, 10).map(createCard).join('');
  if (newGrid) newGrid.innerHTML = games.slice(7, 12).map(createCard).join('');

  const $ = id => document.getElementById(id);

  // --- 2. Modals Management ---
  function openModal(id) {
    const m = $(id);
    if (m) m.classList.add('show');
  }

  function closeModal(id) {
    const m = $(id);
    if (m) m.classList.remove('show');
    if (id === 'gameModal') stopGame();
  }

  document.querySelectorAll('[data-close]').forEach(b => {
    b.addEventListener('click', () => closeModal(b.dataset.close));
  });

  // Login handler
  const loginBtn = $('loginBtn');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      const user = localStorage.getItem('crazy_user');
      if (user) {
        $('sideTitle').textContent = 'Profile';
        $('sideText').textContent = 'Logged in as ' + user;
        openModal('sideModal');
      } else {
        openModal('loginModal');
      }
    });
  }

  const loginSubmit = $('loginSubmit');
  if (loginSubmit) {
    loginSubmit.addEventListener('click', () => {
      const name = $('loginName').value.trim();
      if (!name) return;
      localStorage.setItem('crazy_user', name);
      loginBtn.textContent = name;
      closeModal('loginModal');
    });
  }

  // Sidebar buttons click
  document.querySelectorAll('.side-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.side-item').forEach(x => x.classList.remove('active'));
      item.classList.add('active');
      
      const title = item.querySelector('span')?.textContent || 'Menu';
      const cat = item.dataset.cat;

      if (cat) {
        // Filter search bar
        $('search').value = cat;
        $('search').dispatchEvent(new Event('input'));
      } else {
        $('sideTitle').textContent = title;
        $('sideText').textContent = 'Navigated to ' + title;
        openModal('sideModal');
      }
    });
  });

  // Search Bar Filter
  const searchInput = $('search');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll('.game-card').forEach(card => {
        const title = card.dataset.title.toLowerCase();
        const cat = card.dataset.cat.toLowerCase();
        card.style.display = (!q || title.includes(q) || cat.includes(q)) ? 'flex' : 'none';
      });
    });
  }

  // --- 3. Dynamic Multi-Engine Game Engine ---
  const canvas = $('gameCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let gameLoopId = null;
  let gameState = { running: false, score: 0, cat: 'Action', title: '' };
  let mouse = { x: 0, y: 0, clicked: false };
  let keys = {};
  let gameObjects = [];

  function resizeCanvas() {
    if (canvas && canvas.parentElement) {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    }
  }

  if (canvas) {
    canvas.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.addEventListener('mousedown', () => { mouse.clicked = true; });
  }

  window.addEventListener('keydown', e => keys[e.key] = true);
  window.addEventListener('keyup', e => keys[e.key] = false);

  function initGameEngine(title, category) {
    resizeCanvas();
    gameState = { running: false, score: 0, cat: category, title };
    $('gameScore').textContent = '0';
    $('playGameBtn').textContent = 'Start Game';
    gameObjects = [];

    // Category Specific Engine Setup
    if (category === 'Shooting') {
      $('gameControlsHint').textContent = 'Move mouse to aim, Click to Shoot Targets!';
    } else if (category === 'Driving') {
      $('gameControlsHint').textContent = 'A/D or Left/Right Keys to Dodge Traffic!';
      gameObjects.push({ x: canvas.width / 2, y: canvas.height - 50, w: 24, h: 42 });
    } else if (category === 'Puzzle') {
      $('gameControlsHint').textContent = 'Click matching colored blocks!';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 5; c++) {
          gameObjects.push({
            x: 80 + c * 50, y: 60 + r * 50, w: 40, h: 40,
            color: ['#ff416c', '#11998e', '#ffba08'][Math.floor(Math.random() * 3)]
          });
        }
      }
    } else { // Action / Default
      $('gameControlsHint').textContent = 'Catch targets with your character!';
      gameObjects.push({ x: canvas.width / 2, y: canvas.height - 30, r: 20 });
    }

    renderFrame();
  }

  function startGame() {
    if (gameState.running) return;
    gameState.running = true;
    $('playGameBtn').textContent = 'Pause';
    gameLoopId = requestAnimationFrame(gameLoop);
  }

  function stopGame() {
    gameState.running = false;
    if (gameLoopId) cancelAnimationFrame(gameLoopId);
    $('playGameBtn').textContent = 'Start Game';
  }

  $('playGameBtn').addEventListener('click', () => {
    if (gameState.running) stopGame();
    else startGame();
  });

  let spawnTimer = 0;

  function gameLoop() {
    if (!gameState.running) return;

    spawnTimer++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- SHOOTING GAME ENGINE ---
    if (gameState.cat === 'Shooting') {
      if (spawnTimer % 40 === 0) {
        gameObjects.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: Math.random() * (canvas.height - 60) + 20,
          r: 16, color: '#ff416c'
        });
      }

      for (let i = gameObjects.length - 1; i >= 0; i--) {
        let t = gameObjects[i];
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fillStyle = t.color;
        ctx.fill();

        if (mouse.clicked) {
          let dist = Math.hypot(mouse.x - t.x, mouse.y - t.y);
          if (dist < t.r) {
            gameObjects.splice(i, 1);
            gameState.score += 10;
            $('gameScore').textContent = gameState.score;
          }
        }
      }

      // Crosshair
      ctx.strokeStyle = '#7c5cff';
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2);
      ctx.moveTo(mouse.x - 15, mouse.y); ctx.lineTo(mouse.x + 15, mouse.y);
      ctx.moveTo(mouse.x, mouse.y - 15); ctx.lineTo(mouse.x, mouse.y + 15);
      ctx.stroke();

    // --- DRIVING GAME ENGINE ---
    } else if (gameState.cat === 'Driving') {
      let player = gameObjects[0];
      if (keys['ArrowLeft'] || keys['a']) player.x -= 4;
      if (keys['ArrowRight'] || keys['d']) player.x += 4;

      ctx.fillStyle = '#7c5cff';
      ctx.fillRect(player.x - player.w / 2, player.y - player.h / 2, player.w, player.h);

      if (spawnTimer % 30 === 0) {
        gameObjects.push({
          x: Math.random() * (canvas.width - 60) + 30,
          y: -40, w: 24, h: 42, speed: 3 + Math.random() * 2
        });
      }

      for (let i = gameObjects.length - 1; i > 0; i--) {
        let obs = gameObjects[i];
        obs.y += obs.speed;
        ctx.fillStyle = '#ff416c';
        ctx.fillRect(obs.x - obs.w / 2, obs.y - obs.h / 2, obs.w, obs.h);

        if (obs.y > canvas.height + 50) {
          gameObjects.splice(i, 1);
          gameState.score += 5;
          $('gameScore').textContent = gameState.score;
        }
      }

    // --- PUZZLE ENGINE ---
    } else if (gameState.cat === 'Puzzle') {
      gameObjects.forEach(b => {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        if (mouse.clicked && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) {
          b.color = ['#ff416c', '#11998e', '#ffba08'][Math.floor(Math.random() * 3)];
          gameState.score += 2;
          $('gameScore').textContent = gameState.score;
        }
      });

    // --- ACTION ENGINE ---
    } else {
      let player = gameObjects[0];
      player.x = mouse.x;

      ctx.fillStyle = '#7c5cff';
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
      ctx.fill();

      if (spawnTimer % 30 === 0) {
        gameObjects.push({
          x: Math.random() * canvas.width,
          y: 0, r: 10, speed: 3
        });
      }

      for (let i = gameObjects.length - 1; i > 0; i--) {
        let item = gameObjects[i];
        item.y += item.speed;
        ctx.fillStyle = '#ffba08';
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();

        if (Math.hypot(player.x - item.x, player.y - item.y) < player.r + item.r) {
          gameObjects.splice(i, 1);
          gameState.score += 10;
          $('gameScore').textContent = gameState.score;
        }
      }
    }

    mouse.clicked = false;
    gameLoopId = requestAnimationFrame(gameLoop);
  }

  function renderFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // --- 4. Card Click Listener Attachment ---
  function attachCardEvents() {
    document.querySelectorAll('.game-card').forEach(card => {
      card.addEventListener('click', () => {
        const title = card.dataset.title;
        const cat = card.dataset.cat;

        $('gameTitle').textContent = title;
        $('gameCategory').textContent = cat;

        openModal('gameModal');
        initGameEngine(title, cat);
      });
    });
  }

  attachCardEvents();
});