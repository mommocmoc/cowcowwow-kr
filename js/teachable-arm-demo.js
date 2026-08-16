// Interactive Teachable Arm demo — a web re-creation of the 2019 classroom kit.
// Injects itself into the detail page only for ?id=teachable-arm-2019; every
// other page bails out on the first line. A Three.js 3-axis robot arm performs
// one of three moves per "class", exactly like the original app: train on your
// hand, the arm responds. Here the "model" is MediaPipe hand-landmark finger
// counting (show 1 / 2 / 3 fingers), with buttons + keys 1–3 as a no-camera
// fallback. Three.js and MediaPipe load from CDN only on this page — the rest
// of the site stays dependency-free.
(function () {
  if (new URLSearchParams(location.search).get("id") !== "teachable-arm-2019") return;
  const body = document.querySelector("#detail .detail-body");
  if (!body) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
  const MP_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  const MP_WASM = MP_URL + "/wasm";
  const MP_MODEL =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

  // Poses are [base yaw, shoulder pitch, elbow pitch] in radians.
  const IDLE = [0, -0.35, 1.35];
  const MOVES = {
    1: {
      label: { ko: "클래스 1 · 인사", en: "Class 1 · Bow" },
      frames: [
        { t: 0.0, p: IDLE },
        { t: 0.55, p: [0, 0.18, 2.05] },
        { t: 0.95, p: [0, -0.05, 1.7] },
        { t: 1.35, p: [0, 0.18, 2.05] },
        { t: 2.1, p: IDLE },
      ],
    },
    2: {
      label: { ko: "클래스 2 · 손 흔들기", en: "Class 2 · Wave" },
      frames: [
        { t: 0.0, p: IDLE },
        { t: 0.5, p: [0.85, -0.55, 1.5] },
        { t: 0.9, p: [0.3, -0.55, 1.55] },
        { t: 1.3, p: [0.85, -0.55, 1.5] },
        { t: 1.7, p: [0.3, -0.55, 1.55] },
        { t: 2.4, p: IDLE },
      ],
    },
    3: {
      label: { ko: "클래스 3 · 춤", en: "Class 3 · Dance" },
      frames: [
        { t: 0.0, p: IDLE },
        { t: 0.4, p: [0.7, -0.1, 1.9] },
        { t: 0.8, p: [-0.7, -0.6, 1.0] },
        { t: 1.2, p: [0.7, 0.1, 2.1] },
        { t: 1.6, p: [-0.7, -0.7, 0.9] },
        { t: 2.1, p: [0, -0.95, 2.25] },
        { t: 2.6, p: [0, 0.15, 0.7] },
        { t: 3.3, p: IDLE },
      ],
    },
  };

  // This demo's own copy. Each demo keeps its strings local rather than adding
  // them to js/i18n.js, so a demo file stays self-contained and inert elsewhere.
  const T = {
    ko: {
      heading: "직접 해보기 &mdash; 팔을 학습시켜 보세요",
      hint: `웹캠에 <strong>손가락 1, 2, 3개</strong>를 보여주면 팔이 그 클래스의 동작을
        수행합니다 &mdash; 아래 버튼이나 1&ndash;3 키를 눌러도 됩니다.
        영상은 브라우저 밖으로 나가지 않습니다.`,
      camPreview: "웹캠 미리보기",
      classesLabel: "Teachable Arm 클래스",
      btn1: "1 &middot; 인사",
      btn2: "2 &middot; 손 흔들기",
      btn3: "3 &middot; 춤",
      camOn: "카메라 켜기",
      camOff: "카메라 끄기",
      libFail: "3D 라이브러리를 불러오지 못했습니다 — 연결을 확인하고 새로고침해 주세요.",
      loadingModel: "손 인식 모델을 불러오는 중…",
      requestingCam: "카메라 권한을 요청하는 중…",
      showFingers: "손가락 1, 2, 3개를 보여주세요 — 잠깐 그대로 유지하면 됩니다.",
      camDenied: "카메라 권한이 거부되었습니다 — 아래 버튼은 그대로 작동합니다.",
      camFail: "손 인식을 시작하지 못했습니다 — 아래 버튼은 그대로 작동합니다.",
      camIdle: "카메라가 꺼져 있습니다 — 켜면 손으로 팔을 움직일 수 있습니다.",
    },
    en: {
      heading: "Try it &mdash; teach the arm",
      hint: `Show <strong>1, 2 or 3 fingers</strong> to your webcam and the arm
        performs that class's move &mdash; or press the buttons / keys 1&ndash;3.
        Nothing leaves your browser.`,
      camPreview: "Webcam preview",
      classesLabel: "Teachable Arm classes",
      btn1: "1 &middot; Bow",
      btn2: "2 &middot; Wave",
      btn3: "3 &middot; Dance",
      camOn: "Enable camera",
      camOff: "Stop camera",
      libFail: "Couldn't load the 3D library — check your connection and reload.",
      loadingModel: "Loading hand model…",
      requestingCam: "Requesting camera…",
      showFingers: "Show 1, 2 or 3 fingers — hold steady for a beat.",
      camDenied: "Camera permission denied — the buttons below still work.",
      camFail: "Couldn't start hand tracking — the buttons below still work.",
      camIdle: "Camera is off — enable it to control the arm by hand.",
    },
  }[window.LANG === "ko" ? "ko" : "en"];

  // --- Markup (static literals only — no PROJECTS data interpolated) --------
  const demo = document.createElement("section");
  demo.className = "block ta-demo";
  demo.innerHTML = `
    <h2>${T.heading}</h2>
    <p class="ta-hint">${T.hint}</p>
    <div class="ta-stage">
      <canvas class="ta-canvas" aria-hidden="true"></canvas>
      <span class="ta-class" aria-live="polite"></span>
      <video class="ta-cam" playsinline muted aria-label="${T.camPreview}" hidden></video>
    </div>
    <div class="ta-controls" role="group" aria-label="${T.classesLabel}">
      <button class="ta-btn" type="button" data-class="1">${T.btn1}</button>
      <button class="ta-btn" type="button" data-class="2">${T.btn2}</button>
      <button class="ta-btn" type="button" data-class="3">${T.btn3}</button>
      <button class="ta-btn ta-cam-btn" type="button" aria-pressed="false">${T.camOn}</button>
    </div>
    <p class="ta-status" role="status"></p>
  `;
  body.insertBefore(demo, body.firstChild);

  const stage = demo.querySelector(".ta-stage");
  const canvas = demo.querySelector(".ta-canvas");
  const camVideo = demo.querySelector(".ta-cam");
  const classEl = demo.querySelector(".ta-class");
  const statusEl = demo.querySelector(".ta-status");
  const camBtn = demo.querySelector(".ta-cam-btn");
  const classBtns = Array.from(demo.querySelectorAll(".ta-btn[data-class]"));

  function setStatus(msg) {
    statusEl.textContent = msg;
  }

  // --- Three.js scene ---------------------------------------------------------
  // Loaded eagerly (the arm should greet the visitor), but only on this page.
  let three = null; // { renderer, scene, camera, joints } once ready

  const threeReady = import(THREE_URL)
    .then((THREE) => {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
      camera.position.set(4.4, 3.1, 5.6);
      camera.lookAt(0, 1.35, 0);

      scene.add(new THREE.HemisphereLight(0xbfc7d1, 0x1a1c20, 1.5));
      const key = new THREE.DirectionalLight(0xffffff, 2.6);
      key.position.set(4, 6, 5);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xffffff, 0.8);
      fill.position.set(-2, 2, 7);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0x6f83ff, 0.9);
      rim.position.set(-5, 3, -4);
      scene.add(rim);

      // Metalness kept low: with no environment map, high metalness just
      // reads as black.
      const alu = new THREE.MeshStandardMaterial({ color: 0xd8dcd8, metalness: 0.45, roughness: 0.35 });
      const steel = new THREE.MeshStandardMaterial({ color: 0xa2a8ad, metalness: 0.55, roughness: 0.3 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x1c1e21, metalness: 0.4, roughness: 0.7 });

      // A slotted link plate: two side plates joined by spacers, like the
      // machined aluminium links on the real arm.
      function link(length) {
        const g = new THREE.Group();
        for (const z of [-0.13, 0.13]) {
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.34, length, 0.06), alu);
          plate.position.set(0, length / 2, z);
          g.add(plate);
        }
        const spacer = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 12), steel);
        spacer.rotation.x = Math.PI / 2;
        spacer.position.y = length / 2;
        g.add(spacer);
        return g;
      }

      // A joint disc (axis along z) with a bolt circle, like the bearing hubs.
      function jointDisc(r) {
        const g = new THREE.Group();
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 40), steel);
        disc.rotation.x = Math.PI / 2;
        g.add(disc);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.24, 24), alu);
        hub.rotation.x = Math.PI / 2;
        g.add(hub);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), dark);
          bolt.rotation.x = Math.PI / 2;
          bolt.position.set(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, 0);
          g.add(bolt);
        }
        return g;
      }

      // Base plate + pedestal (static)
      const basePlate = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 3.6), dark);
      basePlate.position.y = 0.07;
      scene.add(basePlate);
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.5, 32), steel);
      pedestal.position.y = 0.39;
      scene.add(pedestal);

      // Axis 1: base yaw
      const yaw = new THREE.Group();
      yaw.position.y = 0.64;
      scene.add(yaw);
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.6), alu);
      motor.position.y = 0.27;
      yaw.add(motor);

      // Axis 2: shoulder pitch (pivot at the top of the motor block)
      const shoulder = new THREE.Group();
      shoulder.position.y = 0.62;
      yaw.add(shoulder);
      shoulder.add(jointDisc(0.42));
      shoulder.add(link(1.7));

      // Axis 3: elbow pitch (pivot at the top of link 1)
      const elbow = new THREE.Group();
      elbow.position.y = 1.7;
      shoulder.add(elbow);
      elbow.add(jointDisc(0.36));
      const forearm = link(1.9);
      elbow.add(forearm);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 24), alu);
      tip.rotation.x = Math.PI / 2;
      tip.position.y = 1.9;
      forearm.add(tip);

      three = { renderer, scene, camera, joints: { yaw, shoulder, elbow } };
      applyPose(IDLE);
      resize();
      if (reduceMotion) render();
      else startLoop();
    })
    .catch(() => {
      setStatus(T.libFail);
    });

  function applyPose(p) {
    const j = three.joints;
    j.yaw.rotation.y = p[0];
    j.shoulder.rotation.z = p[1];
    j.elbow.rotation.z = p[2] - p[1]; // elbow pose is absolute, joint is relative
  }

  function resize() {
    if (!three) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    three.renderer.setSize(w, h, false);
    three.camera.aspect = w / h;
    three.camera.updateProjectionMatrix();
    render();
  }
  window.addEventListener("resize", resize);

  function render() {
    if (three) three.renderer.render(three.scene, three.camera);
  }

  // --- Motion player ----------------------------------------------------------
  let motion = null; // { frames, start } while a move is playing
  let raf = 0;

  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function samplePose(frames, t) {
    if (t <= frames[0].t) return frames[0].p;
    for (let i = 1; i < frames.length; i++) {
      if (t <= frames[i].t) {
        const a = frames[i - 1];
        const b = frames[i];
        const k = ease((t - a.t) / (b.t - a.t));
        return a.p.map((v, j) => v + (b.p[j] - v) * k);
      }
    }
    return frames[frames.length - 1].p;
  }

  function play(cls) {
    const move = MOVES[cls];
    if (!move) return;
    classEl.textContent = t(move.label);
    classEl.classList.add("is-on");
    const btn = classBtns[cls - 1];
    btn.classList.add("is-active");
    setTimeout(() => btn.classList.remove("is-active"), 600);
    motion = { frames: move.frames, start: performance.now() };
    if (reduceMotion && !raf) {
      // Still animate — the visitor explicitly asked for the move — but with
      // no idle sway around it (the loop stops at the final frame below).
      startLoop();
    }
  }

  function startLoop() {
    if (raf) return;
    raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!three) return;
    if (motion) {
      const t = (now - motion.start) / 1000;
      applyPose(samplePose(motion.frames, t));
      if (t >= motion.frames[motion.frames.length - 1].t) {
        motion = null;
        classEl.classList.remove("is-on");
        if (reduceMotion) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }
    } else {
      // Idle: a slow mechanical "breath" so the arm reads as alive.
      const s = now / 1000;
      applyPose([
        Math.sin(s * 0.4) * 0.08,
        IDLE[1] + Math.sin(s * 0.8) * 0.02,
        IDLE[2] + Math.sin(s * 0.6 + 1) * 0.03,
      ]);
    }
    render();
  }

  // --- Hand tracking: MediaPipe finger counting -------------------------------
  // Loaded only when the visitor opts in (camera needs a user gesture anyway).
  let landmarker = null;
  let stream = null;
  let camRaf = 0;
  let lastDetect = 0;
  let rawCount = -1;
  let rawSince = 0;
  let stableClass = 0;

  camBtn.addEventListener("click", () => (stream ? stopCamera() : startCamera()));

  async function startCamera() {
    camBtn.disabled = true;
    try {
      if (!landmarker) {
        setStatus(T.loadingModel);
        const vision = await import(MP_URL);
        const files = await vision.FilesetResolver.forVisionTasks(MP_WASM);
        landmarker = await vision.HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MP_MODEL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 1,
        });
      }
      setStatus(T.requestingCam);
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      camVideo.srcObject = stream;
      camVideo.hidden = false;
      await camVideo.play();
      camBtn.textContent = T.camOff;
      camBtn.setAttribute("aria-pressed", "true");
      setStatus(T.showFingers);
      camRaf = requestAnimationFrame(detectFrame);
    } catch (err) {
      setStatus(err && err.name === "NotAllowedError" ? T.camDenied : T.camFail);
      stopCamera();
    }
    camBtn.disabled = false;
  }

  function stopCamera() {
    if (camRaf) cancelAnimationFrame(camRaf);
    camRaf = 0;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    camVideo.srcObject = null;
    camVideo.hidden = true;
    camBtn.textContent = T.camOn;
    camBtn.setAttribute("aria-pressed", "false");
    rawCount = -1;
    stableClass = 0;
  }

  function detectFrame(now) {
    camRaf = requestAnimationFrame(detectFrame);
    if (now - lastDetect < 66) return; // ~15 fps is plenty for a held gesture
    lastDetect = now;
    if (camVideo.readyState < 2) return;

    const result = landmarker.detectForVideo(camVideo, now);
    const lm = result.landmarks && result.landmarks[0];
    const count = lm ? countFingers(lm) : -1;

    if (count !== rawCount) {
      rawCount = count;
      rawSince = now;
      return;
    }
    // Debounce: the same count must hold ~350 ms before it becomes a class.
    if (now - rawSince < 350) return;
    const cls = count >= 1 && count <= 3 ? count : 0;
    if (cls !== stableClass) {
      stableClass = cls;
      if (cls) play(cls);
    } else if (cls && !motion) {
      play(cls); // still holding the gesture → keep performing
    }
  }

  // A finger is "extended" when it is straight at its middle joint: the angle
  // between (pip→mcp) and (pip→tip) stays close to 180°. Orientation-free, so
  // it works with the hand upside down or sideways. Thumb uses its IP joint.
  function countFingers(lm) {
    const chains = [
      [2, 3, 4],   // thumb: mcp, ip, tip
      [5, 6, 8],   // index: mcp, pip, tip
      [9, 10, 12], // middle
      [13, 14, 16],// ring
      [17, 18, 20],// pinky
    ];
    let n = 0;
    for (const [mcp, pip, tip] of chains) {
      const ax = lm[mcp].x - lm[pip].x, ay = lm[mcp].y - lm[pip].y;
      const bx = lm[tip].x - lm[pip].x, by = lm[tip].y - lm[pip].y;
      const cos =
        (ax * bx + ay * by) /
        (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1);
      if (cos < -0.6) n++; // ≳127° at the joint counts as straight
    }
    return n;
  }

  // --- Fallback input: buttons + global 1–3 keys ------------------------------
  classBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      threeReady.then(() => play(Number(btn.dataset.class)));
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (/^[1-3]$/.test(e.key)) threeReady.then(() => play(Number(e.key)));
  });

  setStatus(T.camIdle);
})();
