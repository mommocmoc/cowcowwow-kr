// Interactive VUZE demo — a playable web port of the 2017 instrument.
// Injects itself into the detail page only for ?id=vuze-2017; every other
// page bails out on the first line. Six pads tuned to A minor pentatonic so
// any combination harmonizes; hits light a NeoPixel-style strip and drive a
// wireframe "projection" on a canvas behind the pads.
(function () {
  if (new URLSearchParams(location.search).get("id") !== "vuze-2017") return;
  const body = document.querySelector("#detail .detail-body");
  if (!body) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PADS = [
    { note: "A3", freq: 220.0 },
    { note: "C4", freq: 261.63 },
    { note: "D4", freq: 293.66 },
    { note: "E4", freq: 329.63 },
    { note: "G4", freq: 392.0 },
    { note: "A4", freq: 440.0 },
  ];
  const PINK = [255, 47, 160];
  const BLUE = [41, 197, 255];

  // This demo's own copy. Each demo keeps its strings local rather than adding
  // them to js/i18n.js, so a demo file stays self-contained and inert elsewhere.
  const T = {
    ko: {
      heading: "직접 해보기 &mdash; 패드를 두드려 보세요",
      hint: "패드를 클릭하거나 1&ndash;6 키를 누르세요. 어떤 조합이든 어울립니다 &mdash; 소리를 켜고 들어보세요.",
      padsLabel: "VUZE 드럼 패드",
      pad: (i, note) => `${i}번 패드, ${note}음`,
    },
    en: {
      heading: "Try it &mdash; play the pads",
      hint: "Click / tap the pads, or press keys 1&ndash;6. Every note harmonizes &mdash; sound on.",
      padsLabel: "VUZE drum pads",
      pad: (i, note) => `Pad ${i}, note ${note}`,
    },
  }[window.LANG === "ko" ? "ko" : "en"];

  // --- Markup (static literals only — no PROJECTS data interpolated) --------
  const demo = document.createElement("section");
  demo.className = "block vuze-demo";
  demo.innerHTML = `
    <h2>${T.heading}</h2>
    <p class="vuze-hint">${T.hint}</p>
    <div class="vuze-stage">
      <canvas class="vuze-canvas" aria-hidden="true"></canvas>
      <div class="vuze-pads" role="group" aria-label="${T.padsLabel}">
        ${clusterHtml("pink", 0)}
        ${clusterHtml("blue", 3)}
      </div>
    </div>
  `;
  body.insertBefore(demo, body.firstChild);

  function clusterHtml(color, start) {
    let out = `<div class="vuze-cluster" data-cluster="${color}">`;
    for (let i = start; i < start + 3; i++) {
      out += `
        <div class="vuze-padwrap">
          <button class="vuze-pad" type="button" data-pad="${i}"
                  aria-label="${T.pad(i + 1, PADS[i].note)}"></button>
          <span class="vuze-led" aria-hidden="true">${"<i></i>".repeat(8)}</span>
        </div>`;
    }
    return out + "</div>";
  }

  const stage = demo.querySelector(".vuze-stage");
  const canvas = demo.querySelector(".vuze-canvas");
  const pads = Array.from(demo.querySelectorAll(".vuze-pad"));
  const leds = Array.from(demo.querySelectorAll(".vuze-led"));
  // Resolve each pad's cluster color once for the Web Animations keyframes.
  const glows = pads.map(
    (p) => getComputedStyle(p).getPropertyValue("--led").trim() || "#fff"
  );

  // --- Sound: lazy AudioContext + fire-and-forget voices ---------------------
  // Created inside the first hit (a user gesture) to satisfy autoplay policy;
  // resume() is retried on every hit because iOS re-suspends aggressively.
  let audio = null;
  let liveVoices = 0;

  function getAudio() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.5;
      // Soft limiter so mashing all six pads never clips.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 12;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.25;
      master.connect(comp);
      comp.connect(ctx.destination);
      const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      audio = { ctx, master, noiseBuf };
    }
    if (audio.ctx.state === "suspended") audio.ctx.resume().catch(() => {});
    return audio;
  }

  function playNote(freq) {
    const a = getAudio();
    if (!a || liveVoices > 24) return;
    const { ctx, master, noiseBuf } = a;
    const t = ctx.currentTime;
    const dur = 1.1 - ((freq - 220) / 440) * 0.5; // lower notes ring longer

    const voice = ctx.createGain();
    voice.connect(master);

    // 1. Strike body: filtered triangle with a fast percussive envelope.
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = freq * 6;
    lp.Q.value = 0.7;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.55, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp).connect(env).connect(voice);
    osc.start(t);
    osc.stop(t + dur + 0.1);
    let tail = osc;

    // 2. Stick transient: a 30 ms band-passed noise click.
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800;
    bp.Q.value = 1;
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.15, t);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    noise.connect(bp).connect(nEnv).connect(voice);
    noise.start(t);
    noise.stop(t + 0.05);

    // 3. Harmonic halo (fifth + octave) — skipped under load to bound CPU.
    if (liveVoices <= 16) {
      for (const ratio of [1.5, 2]) {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = freq * ratio;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.1, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        o.connect(g).connect(voice);
        o.start(t);
        o.stop(t + 1.7);
        tail = o; // halo outlives the strike — it owns cleanup
      }
    }

    liveVoices++;
    tail.onended = () => {
      liveVoices--;
      voice.disconnect();
    };
  }

  // --- Canvas: reactive wire line + wireframe cube ---------------------------
  const g2d = canvas.getContext("2d");
  const energies = new Float32Array(6);
  const padX = new Float32Array(6); // pad centers measured in stage space
  let raf = 0;
  let lastT = 0;
  let rotX = 0.5;
  let rotY = 0.4;
  let fadeTimer = 0;

  const VERTS = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    g2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sr = stage.getBoundingClientRect();
    pads.forEach((p, i) => {
      const r = p.getBoundingClientRect();
      padX[i] = r.left + r.width / 2 - sr.left;
    });
    draw(totalEnergy(), 0);
  }

  function totalEnergy() {
    let total = 0;
    for (let i = 0; i < 6; i++) total += energies[i];
    return total;
  }

  function rgba(c, a) {
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }

  function draw(total, time) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    g2d.clearRect(0, 0, w, h);

    const pinkE = energies[0] + energies[1] + energies[2];
    const blueE = energies[3] + energies[4] + energies[5];

    // Wireframe cube — always faintly present (the idle "projection"),
    // blooming and tinting toward whichever cluster was hit.
    const size = Math.min(w, h) * (0.17 + Math.min(total, 1.5) * 0.07);
    const cx = w / 2;
    const cy = h * 0.4;
    const alpha = Math.min(0.85, 0.1 + total * 0.45);
    const mixT = blueE / (pinkE + blueE || 1);
    const col = [
      Math.round(PINK[0] + (BLUE[0] - PINK[0]) * mixT),
      Math.round(PINK[1] + (BLUE[1] - PINK[1]) * mixT),
      Math.round(PINK[2] + (BLUE[2] - PINK[2]) * mixT),
    ];
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const pts = VERTS.map(([x, y, z]) => {
      const px = x * cosY + z * sinY;
      let pz = -x * sinY + z * cosY;
      const py = y * cosX - pz * sinX;
      pz = y * sinX + pz * cosX;
      const s = 3 / (3 + pz);
      return [cx + px * size * s, cy + py * size * s];
    });
    g2d.strokeStyle = rgba(col, alpha);
    g2d.lineWidth = 1.2;
    g2d.beginPath();
    for (const [aI, bI] of EDGES) {
      g2d.moveTo(pts[aI][0], pts[aI][1]);
      g2d.lineTo(pts[bI][0], pts[bI][1]);
    }
    g2d.stroke();

    if (total < 0.01) return;

    // Reactive wire line: gaussian bumps under each hit pad, pink→blue stroke.
    const midY = h * 0.62;
    const grad = g2d.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, rgba(PINK, Math.min(0.7, 0.1 + pinkE * 0.5)));
    grad.addColorStop(1, rgba(BLUE, Math.min(0.7, 0.1 + blueE * 0.5)));
    g2d.strokeStyle = grad;
    g2d.lineWidth = 1.5;
    g2d.beginPath();
    const sigma = w * 0.06;
    for (let x = 0; x <= w; x += 6) {
      let amp = 0;
      for (let i = 0; i < 6; i++) {
        const d = (x - padX[i]) / sigma;
        amp += energies[i] * Math.exp(-d * d);
      }
      const y = midY + Math.sin(x * 0.045 + time * 6) * amp * h * 0.16;
      if (x === 0) g2d.moveTo(x, y);
      else g2d.lineTo(x, y);
    }
    g2d.stroke();
  }

  function frame(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05); // clamp tab-switch jumps
    lastT = now;
    const decay = Math.pow(0.001, dt / 1.2);
    for (let i = 0; i < 6; i++) energies[i] *= decay;
    const total = totalEnergy();
    rotX += dt * (0.3 + total * 1.2);
    rotY += dt * (0.45 + total * 1.8);
    draw(total, now / 1000);
    if (total > 0.003) {
      raf = requestAnimationFrame(frame);
    } else {
      raf = 0; // loop stops itself — zero CPU while idle
      for (let i = 0; i < 6; i++) energies[i] = 0;
      draw(0, 0);
    }
  }

  function kick(i) {
    energies[i] = 1;
    if (reduceMotion) {
      // One static frame per hit, no continuous animation.
      draw(totalEnergy(), 0);
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(() => {
        energies.fill(0);
        draw(0, 0);
      }, 900);
      return;
    }
    if (!raf) {
      lastT = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  // --- Hit feedback -----------------------------------------------------------
  function flashLed(strip) {
    // Remove + reflow + re-add so a rapid re-hit restarts the chase.
    strip.classList.remove("is-lit");
    void strip.offsetWidth;
    strip.classList.add("is-lit");
    clearTimeout(strip._vuzeT);
    strip._vuzeT = setTimeout(() => strip.classList.remove("is-lit"), 160);
  }

  function hitPad(i) {
    playNote(PADS[i].freq);
    flashLed(leds[i]);
    const pad = pads[i];
    if (reduceMotion) {
      pad.classList.add("is-hit");
      clearTimeout(pad._vuzeT);
      pad._vuzeT = setTimeout(() => pad.classList.remove("is-hit"), 200);
    } else {
      // Web Animations restart cleanly on rapid re-taps, unlike CSS classes.
      pad.animate(
        [
          { transform: "scale(1)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
          {
            transform: "scale(0.93)",
            boxShadow: `0 0 24px ${glows[i]}, inset 0 0 18px ${glows[i]}`,
            offset: 0.15,
          },
          { transform: "scale(1)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
        ],
        { duration: 260, easing: "ease-out" }
      );
    }
    kick(i);
  }

  // --- Input: pointer, pad keyboard, global 1–6 keys ---------------------------
  pads.forEach((pad, i) => {
    pad.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      hitPad(i);
    });
    pad.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(); // stop Space scroll + the synthetic click double-fire
        hitPad(i);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[1-6]$/.test(e.key)) hitPad(Number(e.key) - 1);
  });

  resize();
  window.addEventListener("resize", resize);
})();
