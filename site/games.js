/* Agam Studio games shell + mini games */
(function () {
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  /* ---- Same feel as portfolio: stars, cursor, scroll bars, mobile nav ---- */
  function initShell() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = $("#games-stars");
    const mouse = { x: 0, y: 0 };
    if (canvas && !prefersReduced) {
      const ctx = canvas.getContext("2d");
      let stars = [];
      let raf = 0;

      function rebuild() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        stars = [];
        for (let i = 0; i < 150; i++) {
          const r = Math.random();
          const color = r > 0.82 ? "#60a5fa" : r > 0.68 ? "#a78bfa" : "#ffffff";
          stars.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            radius: Math.random() * 1.5,
            color,
            velocity: { x: (Math.random() - 0.5) * 0.2, y: (Math.random() - 0.5) * 0.2 },
          });
        }
      }

      function tick() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const px = (mouse.x - window.innerWidth / 2) * 0.005;
        const py = (mouse.y - window.innerHeight / 2) * 0.005;
        stars.forEach((s) => {
          s.x += s.velocity.x - px;
          s.y += s.velocity.y - py;
          if (s.x < 0) s.x = window.innerWidth;
          if (s.x > window.innerWidth) s.x = 0;
          if (s.y < 0) s.y = window.innerHeight;
          if (s.y > window.innerHeight) s.y = 0;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
        });
        raf = requestAnimationFrame(tick);
      }

      rebuild();
      raf = requestAnimationFrame(tick);
      window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      });
      window.addEventListener("resize", rebuild);
    }

    const dot = $("#cursor-dot");
    const ring = $("#cursor-ring");
    if (dot && ring) {
      let x = 0,
        y = 0,
        hover = false;
      window.addEventListener("mousemove", (e) => {
        x = e.clientX;
        y = e.clientY;
        const sc = hover ? 1.5 : 1;
        dot.style.transform = `translate(${x - 6}px, ${y - 6}px) scale(${sc})`;
        ring.style.transform = `translate(${x - 16}px, ${y - 16}px) scale(${sc})`;
      });
      window.addEventListener(
        "mouseover",
        (e) => {
          const t = e.target;
          hover = !!(
            t.closest("a") ||
            t.closest("button") ||
            t.tagName === "A" ||
            t.tagName === "BUTTON"
          );
        },
        true
      );
    }

    const topBar = $("#scroll-bar-top");
    const sideBar = $("#scroll-bar-side");
    function onScroll() {
      const doc = document.documentElement;
      const st = window.scrollY;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const p = st / max;
      if (topBar) topBar.style.transform = `scaleX(${p})`;
      if (sideBar) sideBar.style.height = `${p * 100}%`;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    const toggle = $("#nav-toggle");
    const mobile = $("#nav-mobile");
    if (toggle && mobile) {
      toggle.addEventListener("click", () => {
        const open = mobile.classList.toggle("hidden") === false;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      mobile.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          mobile.classList.add("hidden");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  initShell();

  /* ---- Lobby ↔ stage ---- */
  const lobby = $("#games-lobby");
  const stage = $("#games-stage");
  const backBtn = $("#games-back");
  $$("[data-open-game]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-game");
      if (!id || !lobby || !stage) return;
      lobby.classList.add("hidden");
      stage.classList.remove("hidden");
      $$(".game-panel").forEach((p) => {
        p.classList.toggle("hidden", p.id !== id);
      });
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    });
  });
  function backToLobby() {
    if (!lobby || !stage) return;
    stage.classList.add("hidden");
    lobby.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (backBtn) backBtn.addEventListener("click", backToLobby);

  /* --- Tic Tac Toe --- */
  (function ttt() {
    const root = $("#game-ttt");
    if (!root) return;
    const gridEl = $(".ttt-grid", root);
    const statusEl = $(".ttt-status", root);
    const resetBtn = $(".ttt-reset", root);
    let board = Array(9).fill("");
    let gameOver = false;

    function wins(b) {
      const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
      ];
      for (const [a, c, d] of lines) {
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
      }
      return b.every(Boolean) ? "draw" : null;
    }

    function bestMove(b) {
      const empty = b.map((v, i) => (v === "" ? i : null)).filter((i) => i !== null);
      for (const i of empty) {
        const t = [...b];
        t[i] = "O";
        if (wins(t) === "O") return i;
      }
      for (const i of empty) {
        const t = [...b];
        t[i] = "X";
        if (wins(t) === "X") return i;
      }
      if (empty.includes(4)) return 4;
      const pref = [0, 2, 6, 8].filter((i) => empty.includes(i));
      if (pref.length) return pref[Math.floor(Math.random() * pref.length)];
      return empty[Math.floor(Math.random() * empty.length)];
    }

    function render() {
      gridEl.innerHTML = "";
      board.forEach((cell, i) => {
        const btn = document.createElement("button");
        btn.className = "ttt-cell";
        btn.textContent = cell;
        btn.disabled = gameOver || cell !== "";
        btn.addEventListener("click", () => move(i, "X"));
        gridEl.appendChild(btn);
      });
    }

    function move(i, who) {
      if (gameOver || board[i]) return;
      board[i] = who;
      const w = wins(board);
      if (w) {
        gameOver = true;
        statusEl.textContent =
          w === "draw" ? "Draw." : w === "X" ? "You win!" : "Computer wins.";
        render();
        return;
      }
      render();
      if (who === "X" && !gameOver) {
        setTimeout(() => {
          const j = bestMove(board);
          move(j, "O");
        }, 200);
      }
    }

    resetBtn.addEventListener("click", () => {
      board = Array(9).fill("");
      gameOver = false;
      statusEl.textContent = "You are X. Tap a cell.";
      render();
    });
    statusEl.textContent = "You are X. Tap a cell.";
    render();
  })();

  /* --- Snake --- */
  (function snake() {
    const root = $("#game-snake");
    if (!root) return;
    const canvas = $(".snake-canvas", root);
    const ctx = canvas.getContext("2d");
    const statusEl = $(".snake-status", root);
    const resetBtn = $(".snake-reset", root);
    const cell = 18;
    const cols = 20;
    const rows = 15;
    canvas.width = cols * cell;
    canvas.height = rows * cell;

    function fillCellRound(x, y, w, h, rad) {
      if (typeof ctx.roundRect === "function") {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, rad);
        ctx.fill();
        return;
      }
      ctx.fillRect(x, y, w, h);
    }

    let snake,
      dir,
      food,
      tick,
      running,
      loopId;

    function randFood() {
      let x, y;
      do {
        x = Math.floor(Math.random() * cols);
        y = Math.floor(Math.random() * rows);
      } while (snake.some(([sx, sy]) => sx === x && sy === y));
      return [x, y];
    }

    function reset() {
      snake = [
        [4, 7],
        [3, 7],
        [2, 7],
      ];
      dir = [1, 0];
      food = randFood();
      tick = 0;
      running = false;
      if (loopId) cancelAnimationFrame(loopId);
      statusEl.textContent = "Arrows to move. Click Start.";
      draw();
    }

    function draw() {
      const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, "#0c1220");
      g.addColorStop(0.5, "#0f172a");
      g.addColorStop(1, "#0a1628");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(96, 165, 250, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * cell + 0.5, 0);
        ctx.lineTo(x * cell + 0.5, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y <= rows; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * cell + 0.5);
        ctx.lineTo(canvas.width, y * cell + 0.5);
        ctx.stroke();
      }
      const pad = 2;
      const inner = cell - pad * 2;
      const r = Math.max(2, inner * 0.22);
      snake.forEach(([x, y], i) => {
        const px = x * cell + pad;
        const py = y * cell + pad;
        ctx.globalAlpha = i === 0 ? 1 : 0.88;
        const grd = ctx.createLinearGradient(px, py, px + inner, py + inner);
        if (i === 0) {
          grd.addColorStop(0, "#93c5fd");
          grd.addColorStop(1, "#2563eb");
        } else {
          grd.addColorStop(0, "#3b82f6");
          grd.addColorStop(1, "#1d4ed8");
        }
        ctx.fillStyle = grd;
        fillCellRound(px, py, inner, inner, r);
      });
      ctx.globalAlpha = 1;
      const fx = food[0] * cell + pad;
      const fy = food[1] * cell + pad;
      ctx.shadowColor = "rgba(244, 114, 182, 0.85)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#fbcfe8";
      fillCellRound(fx, fy, inner, inner, r);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f472b6";
      fillCellRound(fx + 1, fy + 1, inner - 2, inner - 2, r * 0.85);
    }

    function step() {
      const head = snake[0];
      const nx = head[0] + dir[0];
      const ny = head[1] + dir[1];
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
        running = false;
        statusEl.textContent = "Wall hit. Game over. Reset to try again.";
        return;
      }
      if (snake.some(([sx, sy]) => sx === nx && sy === ny)) {
        running = false;
        statusEl.textContent = "Tail bite. Game over.";
        return;
      }
      snake.unshift([nx, ny]);
      if (nx === food[0] && ny === food[1]) {
        food = randFood();
        statusEl.textContent = `Length ${snake.length}`;
      } else snake.pop();
    }

    function loop(ts) {
      if (!running) return;
      loopId = requestAnimationFrame(loop);
      if (ts - tick < 110) return;
      tick = ts;
      step();
      draw();
    }

    resetBtn.addEventListener("click", reset);
    $(".snake-start", root).addEventListener("click", () => {
      if (running) return;
      running = true;
      tick = 0;
      statusEl.textContent = "Go!";
      loopId = requestAnimationFrame(loop);
    });
    window.addEventListener("keydown", (e) => {
      if (!running) return;
      const k = e.key;
      if (k === "ArrowUp" && dir[1] !== 1) dir = [0, -1];
      if (k === "ArrowDown" && dir[1] !== -1) dir = [0, 1];
      if (k === "ArrowLeft" && dir[0] !== 1) dir = [-1, 0];
      if (k === "ArrowRight" && dir[0] !== -1) dir = [1, 0];
    });
    reset();
  })();

  /* --- Memory --- */
  (function memory() {
    const root = $("#game-memory");
    if (!root) return;
    const grid = $(".mem-grid", root);
    const statusEl = $(".mem-status", root);
    const resetBtn = $(".mem-reset", root);
    const icons = ["🎮", "⭐", "🔥", "💎", "🎯", "🌟", "🦊", "🎵"];
    let cards, revealed, lock, pairs;

    function shuffle(a) {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function deal() {
      const deck = shuffle([...icons, ...icons]);
      cards = deck.map((icon, i) => ({ icon, i, matched: false }));
      revealed = [];
      lock = false;
      pairs = 0;
      statusEl.textContent = "Find all pairs.";
      grid.innerHTML = "";
      cards.forEach((c, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mem-card";
        btn.dataset.idx = idx;
        btn.innerHTML = `<span class="back">${c.icon}</span>`;
        btn.addEventListener("click", () => flip(idx));
        grid.appendChild(btn);
      });
    }

    function flip(idx) {
      if (lock || cards[idx].matched || revealed.includes(idx)) return;
      const btn = grid.children[idx];
      btn.classList.add("revealed");
      revealed.push(idx);
      if (revealed.length === 2) {
        lock = true;
        const [a, b] = revealed;
        if (cards[a].icon === cards[b].icon) {
          cards[a].matched = cards[b].matched = true;
          grid.children[a].classList.add("matched");
          grid.children[b].classList.add("matched");
          pairs++;
          revealed = [];
          lock = false;
          if (pairs === 8) statusEl.textContent = "You cleared the board!";
        } else {
          setTimeout(() => {
            grid.children[a].classList.remove("revealed");
            grid.children[b].classList.remove("revealed");
            revealed = [];
            lock = false;
          }, 650);
        }
      }
    }

    resetBtn.addEventListener("click", deal);
    deal();
  })();

  /* --- Whack-a-mole --- */
  (function mole() {
    const root = $("#game-mole");
    if (!root) return;
    const holes = $$(".mole-hole", root);
    const scoreEl = $(".mole-score", root);
    const timeEl = $(".mole-time", root);
    const startBtn = $(".mole-start", root);
    let score, timeLeft, active, timerId, spawnId, playing;

    function clearMoles() {
      holes.forEach((h) => {
        h.classList.remove("active");
        h.textContent = "";
      });
      active = -1;
    }

    function spawn() {
      if (!playing) return;
      clearMoles();
      active = Math.floor(Math.random() * holes.length);
      holes[active].classList.add("active");
      holes[active].textContent = "🐹";
    }

    holes.forEach((h, i) => {
      h.addEventListener("click", () => {
        if (!playing || i !== active) return;
        score++;
        scoreEl.textContent = `Score: ${score}`;
        clearMoles();
      });
    });

    startBtn.addEventListener("click", () => {
      if (playing) return;
      playing = true;
      score = 0;
      timeLeft = 30;
      scoreEl.textContent = "Score: 0";
      timeEl.textContent = "Time: 30s";
      spawn();
      clearInterval(timerId);
      clearInterval(spawnId);
      timerId = setInterval(() => {
        timeLeft--;
        timeEl.textContent = `Time: ${timeLeft}s`;
        if (timeLeft <= 0) {
          playing = false;
          clearInterval(timerId);
          clearInterval(spawnId);
          clearMoles();
          scoreEl.textContent = `Final score: ${score}`;
        }
      }, 1000);
      spawnId = setInterval(() => {
        if (playing && timeLeft > 0) spawn();
      }, 900);
    });
  })();

  /* --- Reaction time (pointer + keyboard; single state machine) --- */
  (function reaction() {
    const root = $("#game-reaction");
    if (!root) return;
    const box = $(".reaction-box", root);
    const statusEl = $(".reaction-status", root);
    if (!box) return;

    let phase = "idle";
    let tGreen = 0;
    let timeoutId = null;
    let lastAction = 0;

    function paint() {
      box.classList.remove("wait", "go", "neutral");
      if (phase === "wait") {
        box.classList.add("wait");
        box.textContent = "Wait for green…";
      } else if (phase === "go") {
        box.classList.add("go");
        box.textContent = "TAP NOW!";
      } else {
        box.classList.add("neutral");
        box.textContent =
          phase === "result"
            ? "Tap for another round"
            : "Tap when the box turns green";
      }
    }

    function clearTimers() {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    }

    function startRound() {
      clearTimers();
      phase = "wait";
      statusEl.textContent = "";
      paint();
      const delay = 1200 + Math.random() * 2800;
      timeoutId = setTimeout(() => {
        timeoutId = null;
        tGreen = performance.now();
        phase = "go";
        paint();
      }, delay);
    }

    function handlePress() {
      const now = performance.now();
      if (now - lastAction < 180) return;
      lastAction = now;

      if (phase === "idle") {
        startRound();
        return;
      }
      if (phase === "wait") {
        clearTimers();
        phase = "idle";
        statusEl.textContent = "Too early. Wait for green.";
        paint();
        return;
      }
      if (phase === "go") {
        const ms = Math.round(performance.now() - tGreen);
        clearTimers();
        statusEl.textContent = `${ms} ms`;
        phase = "result";
        paint();
        return;
      }
      if (phase === "result") {
        startRound();
      }
    }

    box.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      handlePress();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handlePress();
      }
    });

    phase = "idle";
    paint();
  })();

  /* --- Rock Paper Scissors (best of 5, animation, play again) --- */
  (function rps() {
    const root = $("#game-rps");
    if (!root) return;
    const out = $(".rps-out", root);
    const phaseEl = $("#rps-phase");
    const youDisp = $("#rps-you-display");
    const cpuDisp = $("#rps-cpu-display");
    const youScoreEl = $("#rps-you-score");
    const cpuScoreEl = $("#rps-cpu-score");
    const againBtn = $(".rps-again", root);
    const choiceBtns = $$(".rps-choice", root);
    const opts = ["Rock", "Paper", "Scissors"];
    const emoji = { Rock: "🪨", Paper: "📄", Scissors: "✂️" };
    const win = { Rock: "Scissors", Paper: "Rock", Scissors: "Paper" };

    let youScore = 0;
    let cpuScore = 0;
    let busy = false;
    const target = 3;

    function setBusy(on) {
      busy = on;
      choiceBtns.forEach((b) => b.classList.toggle("rps-busy", on));
    }

    function resetMatch() {
      youScore = 0;
      cpuScore = 0;
      youScoreEl.textContent = "0";
      cpuScoreEl.textContent = "0";
      youDisp.textContent = "❔";
      cpuDisp.textContent = "❔";
      youDisp.classList.remove("pop");
      cpuDisp.classList.remove("pop");
      out.textContent = "";
      phaseEl.textContent = "";
      againBtn.classList.add("hidden");
      choiceBtns.forEach((b) => (b.disabled = false));
      setBusy(false);
    }

    function wait(ms) {
      return new Promise((r) => setTimeout(r, ms));
    }

    async function playRound(you) {
      if (busy || youScore >= target || cpuScore >= target) return;
      setBusy(true);
      out.textContent = "";
      phaseEl.textContent = "";
      youDisp.classList.remove("pop");
      cpuDisp.classList.remove("pop");
      youDisp.textContent = "❔";
      cpuDisp.textContent = "❔";

      phaseEl.textContent = "Rock…";
      await wait(400);
      phaseEl.textContent = "Paper…";
      await wait(400);
      phaseEl.textContent = "Scissors…";
      await wait(400);
      phaseEl.textContent = "Shoot!";
      await wait(280);

      const cpu = opts[Math.floor(Math.random() * 3)];
      youDisp.textContent = emoji[you];
      cpuDisp.textContent = emoji[cpu];
      void youDisp.offsetWidth;
      youDisp.classList.add("pop");
      cpuDisp.classList.add("pop");

      let msg;
      if (you === cpu) msg = `Tie: both chose ${you}.`;
      else if (win[you] === cpu) {
        youScore++;
        msg = `You win the round. ${you} beats ${cpu}.`;
      } else {
        cpuScore++;
        msg = `CPU wins the round. ${cpu} beats ${you}.`;
      }
      youScoreEl.textContent = String(youScore);
      cpuScoreEl.textContent = String(cpuScore);
      out.textContent = msg;
      phaseEl.textContent = "";

      if (youScore >= target) {
        out.textContent = `You win the match ${youScore}–${cpuScore}!`;
        againBtn.classList.remove("hidden");
        choiceBtns.forEach((b) => (b.disabled = true));
        setBusy(false);
        return;
      }
      if (cpuScore >= target) {
        out.textContent = `CPU wins the match ${cpuScore}–${youScore}.`;
        againBtn.classList.remove("hidden");
        choiceBtns.forEach((b) => (b.disabled = true));
        setBusy(false);
        return;
      }

      setBusy(false);
    }

    choiceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const you = btn.dataset.pick;
        if (!you || busy) return;
        playRound(you);
      });
    });

    againBtn.addEventListener("click", () => {
      resetMatch();
    });

    resetMatch();
  })();
})();
