// Reality-first comparison of a high-voltage power line and a 230 V home wire.
// Both deliver the same power (2,300 W) through wires of the same 1 ohm resistance.
// Higher voltage means lower current, slower electron drift, fewer collisions per
// second, and drastically lower I^2 * R heat loss.
(() => {
  const box = document.getElementById("power-demo");
  if (!box) return;
  const playButton = document.getElementById("power-play");
  const caption = document.getElementById("power-caption");
  const slider = document.getElementById("line-volts");

  const HEIGHT = 130;
  const POWER = 2300; // watts delivered by both lines
  const HOME_VOLTS = 230;
  const HOME_AMPS = 10;
  const ELECTRON_SPEED = 5.5; // pixels per second per amp

  const lanes = ["grid", "home"].map((id) => {
    const canvas = document.getElementById(id + "-road");
    return {
      id,
      canvas,
      ctx: canvas.getContext("2d"),
      volts: HOME_VOLTS,
      amps: HOME_AMPS,
      width: 0,
      ions: [],
      electrons: [],
    };
  });
  const grid = lanes[0];

  let colors = {};
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false;
  let running = false;
  let lastTime = 0;

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    for (const name of ["page", "ink", "soft", "copper", "glow"]) {
      colors[name] = style.getPropertyValue("--" + name).trim();
    }
  }

  function layout(lane) {
    lane.width = lane.canvas.clientWidth;
    const scale = window.devicePixelRatio || 1;
    lane.canvas.width = Math.round(lane.width * scale);
    lane.canvas.height = Math.round(HEIGHT * scale);
    lane.ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const columns = Math.max(4, Math.round(lane.width / 68));
    lane.ions = [];
    for (const y of [28, 102]) {
      for (let column = 0; column < columns; column++) {
        lane.ions.push({ x: (lane.width * (column + 0.5)) / columns, y, flash: 0 });
      }
    }
    lane.electrons = Array.from({ length: columns }, (_, i) => ({
      x: (lane.width * (i + ((i * 0.618) % 1) * 0.4)) / columns,
      phase: i * 5.1,
    }));
  }

  function circle(ctx, x, y, radius, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  function sign(ctx, x, y, size, plus, color) {
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    if (plus) {
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  function drawWire(lane, time) {
    const { ctx, width, amps } = lane;
    const heat = (amps / HOME_AMPS) ** 2; // normalized 0..1 relative to 100 W

    ctx.fillStyle = colors.page;
    ctx.fillRect(0, 0, width, HEIGHT);

    // Fixed positive ions (copper) vibrate more as wire heat rises
    lane.ions.forEach((ion, i) => {
      const shake = 2.8 * heat;
      const x = ion.x + shake * Math.sin(time * 31 + i * 2.1);
      const y = ion.y + shake * Math.cos(time * 37 + i * 3.7);
      if (ion.flash > 0) {
        ctx.globalAlpha = ion.flash * (0.2 + 0.7 * heat);
        circle(ctx, x, y, 21, colors.glow);
        ctx.globalAlpha = 1;
      }
      circle(ctx, x, y, 13, colors.copper);
      sign(ctx, x, y, 6, true, colors.page);
    });

    // Free electrons (dark ink) drifting left to right (− to +)
    for (const electron of lane.electrons) {
      const x = electron.x + 2 * Math.sin(electron.phase * 13);
      const y = 65 + 10 * Math.sin(electron.phase * 1.7) + 2 * Math.cos(electron.phase * 11);
      circle(ctx, x, y, 7, colors.ink, colors.page);
      sign(ctx, x, y, 3, false, colors.page);
    }

    // Terminal caps on both ends (− left, + right) matching Lesson 3
    ctx.fillStyle = colors.ink;
    ctx.fillRect(0, 0, 18, HEIGHT);
    ctx.fillStyle = colors.copper;
    ctx.fillRect(width - 18, 0, 18, HEIGHT);
    sign(ctx, 9, HEIGHT / 2, 4.5, false, colors.page);
    sign(ctx, width - 9, HEIGHT / 2, 4.5, true, colors.page);
  }

  function moveElectrons(lane, seconds) {
    // Collision rate scales realistically with current so more current = more heat flashes
    const collisionRate = 0.7 * lane.amps;
    for (const ion of lane.ions) ion.flash = Math.max(0, ion.flash - seconds * 3.2);
    for (const electron of lane.electrons) {
      electron.phase += seconds;
      electron.x += ELECTRON_SPEED * lane.amps * seconds;
      if (electron.x > lane.width) electron.x -= lane.width;
      if (Math.random() < seconds * collisionRate) {
        const near = lane.ions.filter((ion) => Math.abs(ion.x - electron.x) < 36);
        if (near.length) near[Math.floor(Math.random() * near.length)].flash = 1;
      }
    }
  }

  function draw() {
    for (const lane of lanes) drawWire(lane, lastTime / 1000);
  }

  function frame(time) {
    if (!playing || !visible) {
      running = false;
      return;
    }
    const seconds = Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;
    for (const lane of lanes) moveElectrons(lane, seconds);
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || !playing || !visible) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  const format = (number) => number.toLocaleString("en-IN", { maximumFractionDigits: 1 });

  function updateText() {
    const ratio = grid.volts / HOME_VOLTS;
    const heat = grid.amps ** 2; // P_loss = I^2 * R for R = 1 ohm
    const equals = Number.isInteger(grid.amps * 10) ? "=" : "≈";

    document.getElementById("grid-sums").textContent =
      `${format(grid.volts)} V × ${format(grid.amps)} A ${equals} ${format(POWER)} W`;
    document.getElementById("line-volts-value").textContent = format(grid.volts) + " V";
    document.getElementById("grid-heat").textContent = format(heat) + " W";
    document.getElementById("grid-heat-bar").style.width = heat + "%";
    const ratioEl = document.getElementById("grid-heat-ratio");
    if (ratioEl) {
      ratioEl.textContent = ratio === 1 ? "(same as home wire)" : `(${ratio * ratio}× less than home wire)`;
    }

    const driftEl = document.getElementById("grid-drift");
    if (driftEl) {
      driftEl.textContent = ratio === 1 ? "Same speed as home wire" : `${ratio}× slower than home wire`;
    }

    if (ratio === 1) {
      caption.textContent =
        "Same voltage means the same current (10 A) and the same I²R heat loss (100 W) in both 1 Ω wires.";
    } else {
      caption.textContent =
        `With ${ratio}× higher voltage, the power line needs only 1/${ratio} of the current (${format(grid.amps)} A). ` +
        `Because wire heating follows I²R, heat loss drops by ${ratio * ratio}× (from 100 W down to ${format(heat)} W).`;
    }
    playButton.textContent = playing ? "Pause" : "Play";
  }

  function readSlider() {
    grid.volts = Number(slider.value);
    grid.amps = POWER / grid.volts;
  }

  slider.addEventListener("input", () => {
    readSlider();
    updateText();
    draw();
  });
  playButton.addEventListener("click", () => {
    playing = !playing;
    updateText();
    start();
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    readColors();
    draw();
  });
  new ResizeObserver(() => {
    if (lanes.every((lane) => lane.canvas.clientWidth === lane.width)) return;
    lanes.forEach(layout);
    draw();
  }).observe(box);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  }).observe(box);

  readColors();
  readSlider();
  lanes.forEach(layout);
  updateText();
  draw();
})();
