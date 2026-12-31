// The moving picture in "Ohm's law in real life".
// Each electron speeds up because of the push, then loses that speed when it
// bumps into an ion. More volts: harder push. More ohms: more bumps.
// On average that makes the drift speed follow volts / ohms, like real current.
(() => {
  const box = document.getElementById("wire-demo");
  const canvas = box.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const voltsInput = document.getElementById("volts");
  const ohmsInput = document.getElementById("ohms");
  const button = box.querySelector("button");

  const HEIGHT = 220;
  const WIRE_TOP = 44;
  const END = 30; // width of the battery ends
  const SPEED = 25; // pixels per second for each amp
  const ION_RADIUS = 13;
  const ELECTRON_RADIUS = 7;

  let width = 0;
  let ions = [];
  let electrons = [];
  let colors = {};
  let volts = 0;
  let ohms = 1;
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false;
  let running = false;
  let lastTime = 0;

  const random = (min, max) => min + Math.random() * (max - min);
  const randomY = () => random(WIRE_TOP + 16, HEIGHT - 16);

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    for (const name of ["page", "ink", "soft", "copper", "glow"]) {
      colors[name] = style.getPropertyValue("--" + name).trim();
    }
  }

  function layout() {
    width = canvas.clientWidth;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(HEIGHT * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const inside = width - 2 * END;
    const columns = Math.max(3, Math.round(inside / 68));
    ions = [];
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < columns; column++) {
        ions.push({
          x: END + (inside * (column + 0.5)) / columns,
          y: WIRE_TOP + ((HEIGHT - WIRE_TOP) * (row + 0.5)) / 3,
          flash: 0,
        });
      }
    }
    electrons = Array.from({ length: columns * 3 }, () => ({
      x: random(END, width - END),
      y: randomY(),
      drift: 0,
      phase: random(0, 100),
    }));
  }

  function move(seconds) {
    for (const ion of ions) ion.flash = Math.max(0, ion.flash - seconds * 4);
    for (const electron of electrons) {
      electron.phase += seconds;
      electron.drift += SPEED * volts * seconds;
      electron.x += electron.drift * seconds;
      if (Math.random() < 1 - Math.exp(-ohms * seconds)) {
        if (volts > 0) flashNearestIon(electron);
        electron.drift = 0;
      }
      if (electron.x > width - END) {
        // One leaves at the + end, and one comes in at the − end.
        electron.x = END;
        electron.y = randomY();
      }
    }
  }

  function flashNearestIon(electron) {
    for (const ion of ions) {
      if (Math.hypot(ion.x - electron.x, ion.y - electron.y) < 32) ion.flash = 1;
    }
  }

  function circle(x, y, radius, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function sign(x, y, size, plus, color) {
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    if (plus) {
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function drawPushArrow() {
    ctx.fillStyle = colors.ink;
    ctx.font = "16px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(volts > 0 ? "Push" : "No push", END, 20);
    if (volts === 0) return;
    const start = END + 46;
    const end = start + 14 + ((width - END - start - 14) * volts) / Number(voltsInput.max);
    ctx.strokeStyle = ctx.fillStyle = colors.copper;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(start, 20);
    ctx.lineTo(end - 10, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(end - 12, 11);
    ctx.lineTo(end, 20);
    ctx.lineTo(end - 12, 29);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, width, HEIGHT);
    drawPushArrow();

    ctx.fillStyle = colors.page;
    ctx.fillRect(0, WIRE_TOP, width, HEIGHT - WIRE_TOP);

    for (const ion of ions) {
      if (ion.flash > 0) {
        ctx.globalAlpha = ion.flash * 0.7;
        circle(ion.x, ion.y, ION_RADIUS + 8, colors.glow);
        ctx.globalAlpha = 1;
      }
      circle(ion.x, ion.y, ION_RADIUS, colors.copper);
      sign(ion.x, ion.y, 6, true, colors.page);
    }

    for (const { x, y, phase } of electrons) {
      const jiggleX = 4 * Math.sin(phase * 9) + 3 * Math.sin(phase * 14.3);
      const jiggleY = 4 * Math.cos(phase * 11) + 3 * Math.sin(phase * 7.7);
      circle(x + jiggleX, y + jiggleY, ELECTRON_RADIUS, colors.glow, colors.copper);
      sign(x + jiggleX, y + jiggleY, 3, false, "#6b3215");
    }

    // The battery ends go on top, so electrons slide in and out behind them.
    ctx.fillStyle = colors.ink;
    ctx.fillRect(0, WIRE_TOP, END - 8, HEIGHT - WIRE_TOP);
    ctx.fillRect(width - END + 8, WIRE_TOP, END - 8, HEIGHT - WIRE_TOP);
    const middle = (WIRE_TOP + HEIGHT) / 2;
    sign((END - 8) / 2, middle, 6, false, colors.page);
    sign(width - (END - 8) / 2, middle, 6, true, colors.page);
  }

  function frame(time) {
    if (!playing || !visible) {
      running = false;
      return;
    }
    move(Math.min(0.05, (time - lastTime) / 1000));
    lastTime = time;
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || !playing || !visible) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  function updateNumbers() {
    volts = Number(voltsInput.value);
    ohms = Number(ohmsInput.value);
    const amps = Number((volts / ohms).toFixed(2));
    const exact = Math.abs(amps - volts / ohms) < 1e-9;
    document.getElementById("volts-value").textContent = volts + " V";
    document.getElementById("ohms-value").textContent = ohms + " Ω";
    document.getElementById("amps-value").textContent =
      `${volts} V ÷ ${ohms} Ω ${exact ? "=" : "≈"} ${amps} A`;
    draw();
  }

  function updateButton() {
    button.textContent = playing ? "Pause" : "Play";
  }

  button.addEventListener("click", () => {
    playing = !playing;
    updateButton();
    start();
  });
  voltsInput.addEventListener("input", updateNumbers);
  ohmsInput.addEventListener("input", updateNumbers);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    readColors();
    draw();
  });
  new ResizeObserver(() => {
    if (canvas.clientWidth === width) return;
    layout();
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  }).observe(canvas);

  readColors();
  layout();
  updateNumbers();
  updateButton();
})();
