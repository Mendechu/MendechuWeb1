/* ====================================================================
   ALVI CHOWDHURY — PORTFOLIO SCRIPT
   1. Day / Cinema theme toggle (saved in localStorage)
   2. Mobile navigation menu
   3. Scroll-reveal animations (IntersectionObserver)
   4. Skill bar fill-in animation
   ==================================================================== */

/* ---------- 1. THEME TOGGLE: Cinema / AI Lab ---------- */
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");

// Load saved theme, default to "cinema"
const savedTheme = localStorage.getItem("portfolio-theme") || "cinema";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current = root.getAttribute("data-theme") === "ai-lab" ? "ai-lab" : "cinema";
  const next = current === "ai-lab" ? "cinema" : "ai-lab";
  applyTheme(next);
  localStorage.setItem("portfolio-theme", next);
});

function applyTheme(theme) {
  if (theme === "ai-lab") {
    root.setAttribute("data-theme", "ai-lab");
    themeLabel.textContent = "AI LAB";
  } else {
    root.removeAttribute("data-theme");
    themeLabel.textContent = "CINEMA";
  }
}

/* ---------- 2. MOBILE NAV ---------- */
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", isOpen);
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

/* ---------- 3. SCROLL REVEAL ---------- */
const revealEls = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealEls.forEach((el) => revealObserver.observe(el));

/* ---------- 4. SKILL BAR FILL ---------- */
const skillBars = document.querySelectorAll(".skill-bar");

const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        skillObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.4 }
);

skillBars.forEach((el) => skillObserver.observe(el));

/* ---------- 5. AI CORE: mouse-reactive glow + lens + robot eyes ---------- */
const heroVisual = document.getElementById("heroVisual");
const lensHighlight = heroVisual ? heroVisual.querySelector(".lens-highlight") : null;
const robotPupils = heroVisual ? heroVisual.querySelectorAll(".robot-pupil") : [];

if (heroVisual && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  document.addEventListener("pointermove", (e) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Glow follows mouse
    heroVisual.style.setProperty("--mx", `${x}%`);
    heroVisual.style.setProperty("--my", `${y}%`);

    // Lens specular highlight follows mouse (Cinema mode)
    if (lensHighlight) {
      lensHighlight.style.top = `${Math.min(Math.max(y, 10), 80)}%`;
      lensHighlight.style.left = `${Math.min(Math.max(x, 10), 80)}%`;
    }

    // Robot pupils track mouse (AI Lab mode)
    const coreObject = heroVisual.querySelector(".core-object");
    if (coreObject && root.getAttribute("data-theme") === "ai-lab") {
      const cr = coreObject.getBoundingClientRect();
      const cx = cr.left + cr.width / 2;
      const cy = cr.top + cr.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(Math.hypot(dx, dy) / 120, 1) * 28;
      const px = `${Math.cos(angle) * dist}%`;
      const py = `${Math.sin(angle) * dist}%`;
      robotPupils.forEach(p => {
        p.style.transform = `translate(${px}, ${py})`;
      });
    } else {
      robotPupils.forEach(p => { p.style.transform = ""; });
    }
  });
}

/* ---------- 6. CORE READOUT: cycling telemetry / slate text ---------- */
const coreReadout = document.getElementById("coreReadout");

const cinemaReadouts = ["REC · TAKE 01", "ROLLING...", "SCENE 04 · TAKE 02", "CUT — CHECK GATE"];
const aiLabReadouts = [
  "MODEL: NLP-7 · STATUS OK",
  "ANALYZING FRAME 0042",
  "PROMPT SCORE: 9.8/10",
  "TRAINING RUN #318",
];

let readoutIndex = 0;

function cycleReadout() {
  if (!coreReadout) return;
  const isAiLab = root.getAttribute("data-theme") === "ai-lab";
  const list = isAiLab ? aiLabReadouts : cinemaReadouts;
  readoutIndex = (readoutIndex + 1) % list.length;
  coreReadout.textContent = list[readoutIndex];
}

if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  setInterval(cycleReadout, 3200);
}

/* ---------- 7. TEXT SCRAMBLE ON HOVER (AI Lab only) ---------- */
const SCRAMBLE_CHARS = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%&*";

function scrambleElement(el) {
  // Skip elements containing child elements (e.g. headings with <br>) —
  // rewriting textContent would destroy that markup.
  if (el.children.length > 0) return;

  const original = el.dataset.originalText || el.textContent;
  el.dataset.originalText = original;

  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  const length = original.length;
  let frame = 0;
  const totalFrames = length * 5; // slower reveal

  if (el._scrambleInterval) clearInterval(el._scrambleInterval);

  el._scrambleInterval = setInterval(() => {
    frame++;
    const revealCount = Math.floor((frame / totalFrames) * length);

    el.textContent = original
      .split("")
      .map((char, i) => {
        if (char === " ") return " ";
        if (i < revealCount) return original[i];
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      })
      .join("");

    if (frame >= totalFrames) {
      clearInterval(el._scrambleInterval);
      el.textContent = original;
    }
  }, 50); // slower tick rate
}

document.querySelectorAll(".hover-fx").forEach((el) => {
  el.addEventListener("mouseenter", () => {
    // Scramble only applies in AI Lab mode; Cinema mode uses the
    // CSS film-flicker animation instead (see style.css).
    if (root.getAttribute("data-theme") === "ai-lab") {
      scrambleElement(el);
    }
  });
});

/* ---------- 8. IMAGE PATH-REVEAL (photography + company grid) ---------- */
const revealImgEls = document.querySelectorAll(".reveal-img");

const revealImgObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealImgObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealImgEls.forEach((el) => revealImgObserver.observe(el));

/* ---------- 9. AI NETWORK BACKGROUND (canvas) ---------- */
const networkCanvas = document.getElementById("aiNetwork");

if (networkCanvas) {
  const nctx = networkCanvas.getContext("2d");
  let networkNodes = [];
  let networkRAF = null;
  const reduceMotion = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

  function resizeNetwork() {
    networkCanvas.width = window.innerWidth;
    networkCanvas.height = window.innerHeight;
    const count = Math.min(60, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    networkNodes = Array.from({ length: count }, () => ({
      x: Math.random() * networkCanvas.width,
      y: Math.random() * networkCanvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function drawNetwork() {
    nctx.clearRect(0, 0, networkCanvas.width, networkCanvas.height);
    nctx.strokeStyle = "rgba(74, 222, 222, 0.18)";
    nctx.fillStyle = "rgba(74, 222, 222, 0.6)";

    const maxDist = 140;

    for (let i = 0; i < networkNodes.length; i++) {
      const a = networkNodes[i];

      if (!reduceMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > networkCanvas.width) a.vx *= -1;
        if (a.y < 0 || a.y > networkCanvas.height) a.vy *= -1;
      }

      for (let j = i + 1; j < networkNodes.length; j++) {
        const b = networkNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDist) {
          nctx.globalAlpha = 1 - dist / maxDist;
          nctx.beginPath();
          nctx.moveTo(a.x, a.y);
          nctx.lineTo(b.x, b.y);
          nctx.stroke();
        }
      }

      nctx.globalAlpha = 0.8;
      nctx.beginPath();
      nctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2);
      nctx.fill();
    }

    nctx.globalAlpha = 1;
  }

  function networkLoop() {
    drawNetwork();
    if (!reduceMotion) {
      networkRAF = requestAnimationFrame(networkLoop);
    }
  }

  function startNetwork() {
    if (networkRAF) return;
    drawNetwork();
    if (!reduceMotion) networkRAF = requestAnimationFrame(networkLoop);
  }

  function stopNetwork() {
    if (networkRAF) {
      cancelAnimationFrame(networkRAF);
      networkRAF = null;
    }
  }

  resizeNetwork();
  startNetwork();

  window.addEventListener("resize", resizeNetwork);

  // Pause the animation loop when not in AI Lab mode to save resources
  const networkThemeObserver = new MutationObserver(() => {
    if (root.getAttribute("data-theme") === "ai-lab") {
      startNetwork();
    } else {
      stopNetwork();
    }
  });
  networkThemeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}

/* ---------- 10. AI LAB MINI-GAME: "Pilot the Core" ---------- */
const gameCanvas = document.getElementById("gameCanvas");
const gameStart = document.getElementById("gameStart");
const gameOverlay = document.getElementById("gameOverlay");
const gameStatus = document.getElementById("gameStatus");
const gameScore = document.getElementById("gameScore");

if (gameCanvas && gameStart) {
  const gctx = gameCanvas.getContext("2d");
  let gameRunning = false;
  let gameRAF = null;
  let plane = { x: 0, y: 0 };
  let pointer = { x: 0, y: 0 };
  let obstacles = [];
  let startTime = 0;
  let spawnTimer = 0;

  function resizeGameCanvas() {
    gameCanvas.width = gameCanvas.clientWidth;
    gameCanvas.height = gameCanvas.clientHeight;
  }

  gameCanvas.addEventListener("pointermove", (e) => {
    const rect = gameCanvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });

  function spawnObstacle() {
    const size = 10 + Math.random() * 14;
    obstacles.push({
      x: gameCanvas.width + size,
      y: Math.random() * gameCanvas.height,
      r: size,
      speed: 1.5 + Math.random() * 2,
    });
  }

  function resetGame() {
    plane.x = gameCanvas.width * 0.15;
    plane.y = gameCanvas.height * 0.5;
    pointer.x = plane.x;
    pointer.y = plane.y;
    obstacles = [];
    spawnTimer = 0;
    startTime = performance.now();
  }

  function drawPlane(x, y) {
    gctx.save();
    gctx.translate(x, y);
    gctx.fillStyle = "#4adede";
    gctx.shadowColor = "#4adede";
    gctx.shadowBlur = 10;
    gctx.beginPath();
    gctx.moveTo(12, 0);
    gctx.lineTo(-10, 7);
    gctx.lineTo(-6, 0);
    gctx.lineTo(-10, -7);
    gctx.closePath();
    gctx.fill();
    gctx.restore();
  }

  function drawObstacle(o) {
    gctx.fillStyle = "#ff6b47";
    gctx.shadowColor = "#ff6b47";
    gctx.shadowBlur = 8;
    gctx.beginPath();
    gctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    gctx.fill();
  }

  function endGame() {
    gameRunning = false;
    if (gameRAF) cancelAnimationFrame(gameRAF);
    const survived = ((performance.now() - startTime) / 1000).toFixed(1);
    gameStatus.textContent = `Crashed after ${survived}s — try again?`;
    gameScore.textContent = "";
    gameStart.textContent = "Restart";
    gameOverlay.classList.remove("hidden");
  }

  function gameLoop() {
    gctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    // Plane eases toward the pointer position
    plane.x += (pointer.x - plane.x) * 0.08;
    plane.y += (pointer.y - plane.y) * 0.08;

    // Spawn obstacles over time
    spawnTimer++;
    if (spawnTimer > 55) {
      spawnObstacle();
      spawnTimer = 0;
    }

    // Move + draw obstacles, check collisions
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= o.speed;

      if (o.x < -o.r) {
        obstacles.splice(i, 1);
        continue;
      }

      const dx = o.x - plane.x;
      const dy = o.y - plane.y;
      if (Math.sqrt(dx * dx + dy * dy) < o.r + 6) {
        drawObstacle(o);
        endGame();
        return;
      }

      drawObstacle(o);
    }

    drawPlane(plane.x, plane.y);

    const elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
    gameScore.textContent = `T+ ${elapsed}s`;

    gameRAF = requestAnimationFrame(gameLoop);
  }

  gameStart.addEventListener("click", () => {
    resizeGameCanvas();
    resetGame();
    gameOverlay.classList.add("hidden");
    gameStatus.textContent = "";
    gameStart.textContent = "Restart";
    gameRunning = true;

    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      gameStatus.textContent = "Reduced motion is enabled — game disabled.";
      gameOverlay.classList.remove("hidden");
      return;
    }

    gameLoop();
  });

  window.addEventListener("resize", () => {
    if (!gameRunning) resizeGameCanvas();
  });

  resizeGameCanvas();
}

/* ---------- 11. PROMPT LAB (AI Lab mode) ---------- */
const promptInput = document.getElementById("promptInput");
const promptStructure = document.getElementById("promptStructure");
const promptOutput = document.getElementById("promptOutput");

if (promptStructure && promptInput && promptOutput) {
  promptStructure.addEventListener("click", () => {
    const raw = promptInput.value.trim();
    if (!raw) {
      promptOutput.innerHTML = "<p class='prompt-output-placeholder'>Type something above first.</p>";
      return;
    }

    const structured = buildStructuredPrompt(raw);
    promptOutput.innerHTML = structured;
  });
}

function buildStructuredPrompt(raw) {
  const lower = raw.toLowerCase();

  const roleMap = [
    [/\b(coffee|cafe|drink|beverage)\b/, "Brand storytelling copywriter with expertise in lifestyle and consumer culture"],
    [/\b(film|movie|cinema|scene|script)\b/, "Screenplay consultant and narrative designer"],
    [/\b(ad|advert|campaign|brand)\b/, "Senior advertising strategist with a background in emotional storytelling"],
    [/\b(code|html|css|javascript|web)\b/, "Full stack developer and technical documentation specialist"],
    [/\b(ai|prompt|model|training)\b/, "AI systems evaluator and prompt engineer"],
    [/\b(photo|image|visual)\b/, "Visual art director and photography editor"],
  ];

  let role = "Expert creative communicator";
  for (const [pattern, r] of roleMap) {
    if (pattern.test(lower)) { role = r; break; }
  }

  return `
    <p style="margin-bottom:10px;color:var(--text-muted);font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;">STRUCTURED OUTPUT</p>
    <p><strong>Role:</strong> Act as a ${role}.</p>
    <p style="margin-top:8px;"><strong>Task:</strong> ${capitalise(raw)}${raw.endsWith(".") ? "" : "."}</p>
    <p style="margin-top:8px;"><strong>Format:</strong> Keep the response concise, clear, and audience aware. Use a warm but authoritative tone. Avoid jargon unless the audience expects it.</p>
    <p style="margin-top:8px;"><strong>Constraint:</strong> Do not add filler phrases or generic introductions. Start directly with the content.</p>
  `;
}

function capitalise(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
