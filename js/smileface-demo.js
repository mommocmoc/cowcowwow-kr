// Interactive Smileface demo — your face is the controller, in the browser.
// Injects itself into the detail page only for ?id=smileface-2022; every other
// page bails out on the first line. A Chrome-dino-style endless runner driven by
// the same two signals the Unity SDK exposed: a smile, and the tilt of your head.
// MediaPipe FaceLandmarker reads both from the webcam; keyboard works as a
// no-camera fallback. MediaPipe loads from CDN only on this page — the rest of
// the site stays dependency-free.
(function () {
  if (new URLSearchParams(location.search).get("id") !== "smileface-2022") return;
  const body = document.querySelector("#detail .detail-body");
  if (!body) return;

  const MP_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  const MP_WASM = MP_URL + "/wasm";
  const MP_MODEL =
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

  // This demo's own copy. Each demo keeps its strings local rather than adding
  // them to js/i18n.js, so a demo file stays self-contained and inert elsewhere.
  const T = {
    ko: {
      heading: "직접 해보기 &mdash; 얼굴로 플레이하세요",
      hint: `<strong>웃으면</strong> 점프, <strong>고개를 기울이면</strong> 숙이기.
        유니티 SDK가 제공하던 그 두 신호를 여기 브라우저에서 그대로 씁니다 &mdash;
        카메라가 없다면 스페이스와 &darr; 키로도 됩니다. 영상은 기기 밖으로 나가지 않습니다.`,
      gameLabel: "엔들리스 러너 게임",
      controlsLabel: "게임 조작",
      start: "시작 &middot; 스페이스",
      restart: "다시 시작",
      camOn: "카메라 켜기",
      camOff: "카메라 끄기",
      loadingModel: "얼굴 인식 모델을 불러오는 중…",
      requestingCam: "카메라 권한을 요청하는 중…",
      calibrating: "잠깐 무표정을 유지해 주세요 — 보정 중…",
      camDenied: "카메라 권한이 거부되었습니다 — 스페이스와 ↓ 키로 계속 플레이할 수 있습니다.",
      camFail: "얼굴 인식을 시작하지 못했습니다 — 스페이스와 ↓ 키로 계속 플레이할 수 있습니다.",
      camIdle: "카메라 꺼짐 — 스페이스로 점프, ↓로 숙이기.",
      ready: "준비 완료 — 웃으면 점프, 고개를 기울이면 숙이기.",
    },
    en: {
      heading: "Try it &mdash; play with your face",
      hint: `<strong>Smile</strong> to jump, <strong>tilt your head</strong> to duck.
        Same two signals the Unity SDK exposed, running here in the browser &mdash;
        no camera? Space and &darr; still work. Nothing leaves your machine.`,
      gameLabel: "Endless runner game",
      controlsLabel: "Game controls",
      start: "Start &middot; Space",
      restart: "Restart",
      camOn: "Enable camera",
      camOff: "Stop camera",
      loadingModel: "Loading the face model…",
      requestingCam: "Requesting camera…",
      calibrating: "Hold a neutral face for a second — calibrating…",
      camDenied: "Camera permission denied — Space and ↓ still play the game.",
      camFail: "Couldn't start face tracking — Space and ↓ still play the game.",
      camIdle: "Camera off — Space jumps, ↓ ducks.",
      ready: "Ready — smile to jump, tilt your head to duck.",
    },
  }[window.LANG === "ko" ? "ko" : "en"];

  // --- Markup (static literals only — no PROJECTS data interpolated) --------
  const demo = document.createElement("section");
  demo.className = "block sf-demo";
  demo.innerHTML = `
    <h2>${T.heading}</h2>
    <p class="sf-hint">${T.hint}</p>
    <div class="sf-stage">
      <canvas class="sf-canvas" aria-label="${T.gameLabel}"></canvas>
      <div class="sf-cam-wrap" hidden>
        <video class="sf-cam" playsinline muted></video>
        <div class="sf-meters" aria-hidden="true">
          <span class="sf-meter sf-meter-smile"><i></i></span>
          <span class="sf-meter sf-meter-tilt"><i></i></span>
        </div>
      </div>
    </div>
    <div class="sf-controls" role="group" aria-label="${T.controlsLabel}">
      <button class="sf-btn sf-start" type="button">${T.start}</button>
      <button class="sf-btn sf-cam-btn" type="button" aria-pressed="false">${T.camOn}</button>
    </div>
    <p class="sf-status" role="status"></p>
  `;
  body.insertBefore(demo, body.firstChild);

  const canvas = demo.querySelector(".sf-canvas");
  const camWrap = demo.querySelector(".sf-cam-wrap");
  const camVideo = demo.querySelector(".sf-cam");
  const camBtn = demo.querySelector(".sf-cam-btn");
  const startBtn = demo.querySelector(".sf-start");
  const statusEl = demo.querySelector(".sf-status");
  const smileBar = demo.querySelector(".sf-meter-smile i");
  const tiltBar = demo.querySelector(".sf-meter-tilt i");
  const ctx = canvas.getContext("2d");

  function setStatus(msg) {
    statusEl.textContent = msg;
  }

  // --- World ------------------------------------------------------------------
  // Everything is authored in design units and scaled to the canvas, so the game
  // plays identically at any size.
  const DESIGN_H = 260;
  const GROUND_Y = 208;
  const GRAVITY = 2400;
  const JUMP_V = -780;
  const SPEED_0 = 420;
  const SPEED_MAX = 940;
  const SPEED_RAMP = 10; // px/s gained per second survived

  const FG = "#e9e9ec";
  const DIM = "#4a4b52";
  const ACCENT = "#ffd166";

  const player = { y: 0, vy: 0, ducking: false, onGround: true };
  let worldW = 800;      // design-unit width, recomputed on resize
  let obstacles = [];
  let clouds = [];
  let speed = SPEED_0;
  let distance = 0;
  let score = 0;
  let best = 0;
  let state = "idle";    // idle | running | over
  let raf = 0;
  let lastT = 0;
  let legPhase = 0;
  let overAt = 0;

  function reset() {
    player.y = 0;
    player.vy = 0;
    player.ducking = false;
    player.onGround = true;
    obstacles = [];
    clouds = [];
    speed = SPEED_0;
    distance = 0;
    score = 0;
    for (let i = 0; i < 3; i++) {
      clouds.push({ x: Math.random() * worldW, y: 30 + Math.random() * 60, s: 0.2 + Math.random() * 0.2 });
    }
    spawn(worldW + 200);
  }

  function spawn(fromX) {
    // Keep spawning until obstacles cover well past the right edge.
    let x = fromX;
    while (x < worldW + 900) {
      const kind = Math.random();
      if (kind < 0.62) {
        // Cactus cluster — jump over it. One height for the whole cluster keeps
        // the drawn shape and the collision box identical.
        const n = 1 + Math.floor(Math.random() * 3);
        const h = 38 + Math.random() * 16;
        obstacles.push({ x, y: GROUND_Y - h, w: 24 * (n - 1) + 18, h, type: "cactus", n });
      } else if (kind < 0.85) {
        // Low flier — jump over it.
        obstacles.push({ x, y: GROUND_Y - 34, w: 46, h: 30, type: "bird" });
      } else {
        // High flier — too tall to jump cleanly, duck under it.
        obstacles.push({ x, y: GROUND_Y - 66, w: 46, h: 30, type: "bird" });
      }
      const last = obstacles[obstacles.length - 1];
      // Gap scales with speed so the next obstacle is always reachable.
      x = last.x + last.w + 260 + Math.random() * 260;
    }
  }

  function jump() {
    if (state === "idle") return start();
    if (state === "over") {
      // Brief lockout so the collision keypress doesn't instantly restart.
      if (performance.now() - overAt > 600) start();
      return;
    }
    if (player.onGround) {
      player.vy = JUMP_V;
      player.onGround = false;
      player.ducking = false;
    }
  }

  function setDuck(on) {
    if (state !== "running") return;
    player.ducking = on;
    // Ducking mid-air drops you faster, exactly like the original.
    if (on && !player.onGround) player.vy = Math.max(player.vy, 900);
  }

  function start() {
    reset();
    state = "running";
    startBtn.textContent = T.restart;
    lastT = performance.now();
    loop(lastT);
  }

  function gameOver() {
    state = "over";
    overAt = performance.now();
    best = Math.max(best, Math.floor(score));
    cancelAnimationFrame(raf);
    raf = 0;
    draw();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - lastT) / 1000, 0.05); // clamp tab-switch jumps
    lastT = now;
    if (state === "running") step(dt);
    draw();
  }

  function step(dt) {
    speed = Math.min(SPEED_MAX, speed + SPEED_RAMP * dt);
    distance += speed * dt;
    score = distance / 12;
    legPhase += dt * (speed / 90);

    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y >= 0) {
      player.y = 0;
      player.vy = 0;
      player.onGround = true;
    }

    for (const c of clouds) {
      c.x -= speed * c.s * dt;
      if (c.x < -120) {
        c.x = worldW + Math.random() * 200;
        c.y = 30 + Math.random() * 60;
      }
    }

    let maxX = 0;
    for (const o of obstacles) {
      o.x -= speed * dt;
      maxX = Math.max(maxX, o.x);
    }
    obstacles = obstacles.filter((o) => o.x + o.w > -50);
    if (maxX < worldW + 400) spawn(maxX + 260 + Math.random() * 260);

    const box = playerBox();
    for (const o of obstacles) {
      // Inset the boxes a little: pixel-perfect corners feel unfair.
      if (
        box.x + 4 < o.x + o.w - 4 &&
        box.x + box.w - 4 > o.x + 4 &&
        box.y + 4 < o.y + o.h - 3 &&
        box.y + box.h - 2 > o.y + 3
      ) {
        gameOver();
        return;
      }
    }
  }

  function playerBox() {
    const w = player.ducking ? 58 : 44;
    const h = player.ducking ? 30 : 47;
    return { x: 92, y: GROUND_Y - h + player.y, w, h };
  }

  // --- Drawing ----------------------------------------------------------------
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(cw * dpr));
    canvas.height = Math.max(1, Math.round(ch * dpr));
    const scale = (ch / DESIGN_H) * dpr;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    worldW = cw / (ch / DESIGN_H);
    draw();
  }
  window.addEventListener("resize", resize);

  function rects(list) {
    for (const [x, y, w, h] of list) ctx.fillRect(x, y, w, h);
  }

  function drawPlayer() {
    const b = playerBox();
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = FG;
    const step2 = player.onGround && Math.floor(legPhase) % 2 === 0;

    if (player.ducking) {
      rects([
        [0, 8, 44, 22],  // body
        [36, 4, 22, 15], // head
        [50, 21, 8, 3],  // jaw
        [0, 4, 10, 8],   // tail
      ]);
      rects(step2 ? [[8, 26, 10, 4]] : [[24, 26, 10, 4]]);
      ctx.fillStyle = "#101014";
      ctx.fillRect(50, 8, 4, 4); // eye
    } else {
      rects([
        [22, 0, 22, 16],  // head
        [30, 16, 14, 5],  // jaw
        [16, 12, 14, 14], // neck
        [6, 22, 26, 16],  // body
        [0, 18, 8, 8],    // tail
        [24, 26, 8, 4],   // arm
      ]);
      rects(step2 ? [[8, 38, 7, 9], [20, 41, 6, 6]] : [[8, 41, 6, 6], [20, 38, 7, 9]]);
      ctx.fillStyle = "#101014";
      ctx.fillRect(36, 4, 4, 4); // eye
    }
    ctx.restore();
  }

  function drawCactus(o) {
    ctx.fillStyle = FG;
    for (let i = 0; i < o.n; i++) {
      const x = o.x + i * 24;
      const y = o.y;
      ctx.fillRect(x + 6, y, 7, o.h);                 // trunk
      // Arms reach out to the edges of the collision box, so the shape you see
      // is the shape you hit.
      const la = y + o.h * 0.36;
      ctx.fillRect(x + 2, la, 5, 3);
      ctx.fillRect(x + 2, la - 10, 3, 13);
      const ra = y + o.h * 0.54;
      ctx.fillRect(x + 12, ra, 5, 3);
      ctx.fillRect(x + 14, ra - 9, 3, 12);
    }
  }

  function drawBird(o) {
    ctx.fillStyle = FG;
    const up = Math.floor(legPhase * 0.7) % 2 === 0;
    ctx.fillRect(o.x + 14, o.y + 12, 26, 7);      // body
    ctx.fillRect(o.x + 36, o.y + 8, 10, 8);       // head
    ctx.fillRect(o.x + 44, o.y + 13, 6, 3);       // beak
    if (up) {
      rects([[o.x + 16, o.y, 18, 5], [o.x + 20, o.y + 4, 12, 8]]);
    } else {
      rects([[o.x + 16, o.y + 19, 18, 5], [o.x + 20, o.y + 14, 12, 8]]);
    }
  }

  function drawCloud(c) {
    ctx.fillStyle = DIM;
    rects([
      [c.x, c.y, 34, 5],
      [c.x + 7, c.y - 5, 20, 5],
      [c.x + 4, c.y + 5, 26, 4],
    ]);
  }

  function drawGround() {
    ctx.fillStyle = DIM;
    ctx.fillRect(0, GROUND_Y, worldW, 2);
    // Pebbles, scrolling with the world so speed is legible.
    const off = distance % 120;
    for (let i = -1; i < worldW / 120 + 1; i++) {
      const x = i * 120 - off;
      ctx.fillRect(x + 18, GROUND_Y + 7, 9, 2);
      ctx.fillRect(x + 62, GROUND_Y + 12, 5, 2);
      ctx.fillRect(x + 90, GROUND_Y + 6, 3, 2);
    }
  }

  function text(str, x, y, opts) {
    const o = opts || {};
    ctx.fillStyle = o.color || FG;
    ctx.font = `${o.weight || 500} ${o.size || 13}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = o.align || "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(str, x, y);
  }

  function draw() {
    ctx.clearRect(0, 0, worldW, DESIGN_H);
    clouds.forEach(drawCloud);
    drawGround();
    for (const o of obstacles) (o.type === "cactus" ? drawCactus : drawBird)(o);
    drawPlayer();

    text(String(Math.floor(score)).padStart(5, "0"), worldW - 14, 26, { align: "right" });
    if (best) {
      text("HI " + String(best).padStart(5, "0"), worldW - 90, 26, { align: "right", color: DIM });
    }

    if (state === "idle") {
      text("SMILE TO JUMP  ·  TILT TO DUCK", worldW / 2, 96, { align: "center", size: 15, color: ACCENT });
      text("press space or hit start", worldW / 2, 120, { align: "center", size: 12, color: DIM });
    } else if (state === "over") {
      text("G A M E   O V E R", worldW / 2, 96, { align: "center", size: 17, color: ACCENT });
      text("smile or press space to run again", worldW / 2, 120, { align: "center", size: 12, color: DIM });
    }
  }

  // --- Face tracking ----------------------------------------------------------
  // Loaded only when the visitor opts in (the camera needs a user gesture anyway).
  let landmarker = null;
  let stream = null;
  let camRaf = 0;
  let lastDetect = 0;
  let smiling = false;
  let calib = null; // { samples: [], smileBase, ready }

  camBtn.addEventListener("click", () => (stream ? stopCamera() : startCamera()));

  async function startCamera() {
    camBtn.disabled = true;
    try {
      if (!landmarker) {
        setStatus(T.loadingModel);
        const vision = await import(MP_URL);
        const files = await vision.FilesetResolver.forVisionTasks(MP_WASM);
        landmarker = await vision.FaceLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MP_MODEL, delegate: "GPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      }
      setStatus(T.requestingCam);
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      camVideo.srcObject = stream;
      camWrap.hidden = false;
      await camVideo.play();
      camBtn.textContent = T.camOff;
      camBtn.setAttribute("aria-pressed", "true");
      calib = { samples: [], smileBase: 0.15, ready: false };
      setStatus(T.calibrating);
      camRaf = requestAnimationFrame(detectFrame);
    } catch (err) {
      setStatus(err && err.name === "NotAllowedError" ? T.camDenied : T.camFail);
      stopCamera(true);
    }
    camBtn.disabled = false;
  }

  // `quiet` keeps the caller's message on screen — startCamera's error path
  // stops the camera but has already explained why.
  function stopCamera(quiet) {
    if (camRaf) cancelAnimationFrame(camRaf);
    camRaf = 0;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    camVideo.srcObject = null;
    camWrap.hidden = true;
    camBtn.textContent = T.camOn;
    camBtn.setAttribute("aria-pressed", "false");
    smiling = false;
    setDuck(false);
    smileBar.style.transform = "scaleX(0)";
    tiltBar.style.transform = "scaleX(0)";
    if (!quiet) setStatus(T.camIdle);
  }

  function detectFrame(now) {
    camRaf = requestAnimationFrame(detectFrame);
    if (now - lastDetect < 33) return; // ~30 fps is plenty for facial input
    lastDetect = now;
    if (camVideo.readyState < 2) return;

    const res = landmarker.detectForVideo(camVideo, now);
    const lm = res.faceLandmarks && res.faceLandmarks[0];
    const shapes = res.faceBlendshapes && res.faceBlendshapes[0];
    if (!lm || !shapes) {
      smileBar.style.transform = "scaleX(0)";
      tiltBar.style.transform = "scaleX(0)";
      return;
    }

    let smile = 0;
    for (const c of shapes.categories) {
      if (c.categoryName === "mouthSmileLeft" || c.categoryName === "mouthSmileRight") {
        smile += c.score / 2;
      }
    }

    // Head roll straight from the eye line — an image-space angle, so it needs
    // no camera intrinsics and no guessing at matrix conventions.
    const eyeL = { x: (lm[33].x + lm[133].x) / 2, y: (lm[33].y + lm[133].y) / 2 };
    const eyeR = { x: (lm[362].x + lm[263].x) / 2, y: (lm[362].y + lm[263].y) / 2 };
    const roll = Math.abs((Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x) * 180) / Math.PI);

    // A second of neutral face sets the smile baseline — resting mouths differ.
    if (!calib.ready) {
      calib.samples.push(smile);
      if (calib.samples.length >= 30) {
        const sorted = calib.samples.slice().sort((a, b) => a - b);
        calib.smileBase = sorted[Math.floor(sorted.length / 2)];
        calib.ready = true;
        setStatus(T.ready);
      }
      return;
    }

    const rise = Math.max(0, smile - calib.smileBase);
    smileBar.style.transform = `scaleX(${Math.min(1, rise / 0.35)})`;
    tiltBar.style.transform = `scaleX(${Math.min(1, roll / 22)})`;

    // Hysteresis on both signals so a face hovering at the threshold doesn't chatter.
    if (!smiling && rise > 0.22) {
      smiling = true;
      jump();
    } else if (smiling && rise < 0.12) {
      smiling = false;
    }
    setDuck(roll > 14 || (player.ducking && roll > 9));
  }

  // --- Keyboard + button fallback ---------------------------------------------
  startBtn.addEventListener("click", start);

  // Space and the arrows are the page's own scroll keys, so the game only claims
  // them while it is actually on screen; scrolled away, the page behaves normally.
  let onScreen = false;
  new IntersectionObserver(
    ([e]) => {
      onScreen = e.isIntersecting;
      if (!onScreen) setDuck(false);
    },
    { threshold: 0.5 }
  ).observe(canvas);

  document.addEventListener("keydown", (e) => {
    if (!onScreen || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === " " || e.key === "ArrowUp") {
      e.preventDefault();
      if (!e.repeat) jump();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setDuck(true);
    }
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowDown") setDuck(false);
  });

  // Tapping the stage jumps, so the game is playable on a phone too.
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    jump();
  });

  resize();
  reset();
  state = "idle";
  draw();
  setStatus(T.camIdle);
})();
