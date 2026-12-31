// The moving picture of a power line and a home wire.
// Both deliver the same energy. The power line uses 5 times the voltage,
// so it needs only a fifth of the current. The slider changes that voltage.
(() => {
  const box = document.getElementById("power-demo");
  const viewButton = document.getElementById("power-view");
  const playButton = document.getElementById("power-play");
  const caption = document.getElementById("power-caption");

  const slider = document.getElementById("line-volts");

  const HEIGHT = 130;
  const POWER = 2300; // watts, the same in both wires
  const HOME_VOLTS = 230;
  const HOME_AMPS = 10;
  const VEHICLE_SPEED = 55; // pixels per second
  const BOX_GAP = 54; // road space for each energy box, the same on both roads
  const ELECTRON_SPEED = 5; // pixels per second for each amp

  // "boxes" is the energy each electron or vehicle carries. One box is 230 V.
  const lanes = ["grid", "home"].map((id) => {
    const canvas = document.getElementById(id + "-road");
    return {
      id,
      canvas,
      ctx: canvas.getContext("2d"),
      boxes: 1,
      amps: HOME_AMPS,
      delivered: 0,
      width: 0,
      ions: [],
      electrons: [],
    };
  });
  const grid = lanes[0];

  let colors = {};
  let view = "electrons";
  let distance = 0;
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false;
  let running = false;
  let lastTime = 0;

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    for (const name of ["page", "ink", "soft", "copper", "glow", "unlit", "water"]) {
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

  function rect(ctx, x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
    }
  }

  function circle(ctx, x, y, radius, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  const energyBox = (ctx, x, y, size) => rect(ctx, x, y, size, size, colors.water, colors.soft);

  // Vehicles are drawn with their front at x.
  function drawVan(ctx, x, boxes) {
    ctx.beginPath();
    ctx.moveTo(x - 72, 46);
    ctx.lineTo(x - 22, 46);
    ctx.lineTo(x - 22, 58);
    ctx.lineTo(x - 9, 58);
    ctx.lineTo(x, 73);
    ctx.lineTo(x, 90);
    ctx.lineTo(x - 72, 90);
    ctx.closePath();
    ctx.fillStyle = colors.page;
    ctx.fill();
    ctx.strokeStyle = colors.soft;
    ctx.lineWidth = 2;
    ctx.stroke();
    const places = [[0, 1], [1, 1], [2, 1], [0, 0], [1, 0]];
    for (const [column, row] of places.slice(0, boxes)) {
      energyBox(ctx, x - 68 + column * 15, 54 + row * 16, 12);
    }
    circle(ctx, x - 58, 92, 7, colors.ink);
    circle(ctx, x - 14, 92, 7, colors.ink);
  }

  function drawBike(ctx, x) {
    circle(ctx, x - 32, 88, 8, null, colors.ink);
    circle(ctx, x - 8, 88, 8, null, colors.ink);
    ctx.beginPath();
    ctx.moveTo(x - 32, 88);
    ctx.lineTo(x - 25, 74);
    ctx.lineTo(x - 12, 74);
    ctx.lineTo(x - 20, 88);
    ctx.lineTo(x - 32, 88);
    ctx.moveTo(x - 8, 88);
    ctx.lineTo(x - 13, 68);
    ctx.lineTo(x - 7, 66);
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    energyBox(ctx, x - 38, 58, 12);
  }

  function drawRoad(lane) {
    const { ctx, width, boxes } = lane;
    rect(ctx, 0, 0, width, HEIGHT, colors.unlit);
    const gap = boxes * BOX_GAP;
    const drawVehicle = boxes === 1 ? drawBike : drawVan;
    // Each vehicle's front reaches the right edge just as its boxes are counted.
    for (let x = width + (distance % gap); x > -80; x -= gap) {
      if (x < width + 80) drawVehicle(ctx, x, boxes);
    }
  }

  function drawWire(lane, time) {
    const { ctx, width, boxes, amps } = lane;
    const heat = (amps / HOME_AMPS) ** 2;
    rect(ctx, 0, 0, width, HEIGHT, colors.page);
    lane.ions.forEach((ion, i) => {
      // Hotter ions shake more, but they never leave their place.
      const shake = 3 * heat;
      const x = ion.x + shake * Math.sin(time * 31 + i * 2.1);
      const y = ion.y + shake * Math.cos(time * 37 + i * 3.7);
      if (ion.flash > 0) {
        ctx.globalAlpha = ion.flash * (0.1 + 0.8 * heat);
        circle(ctx, x, y, 21, colors.glow);
        ctx.globalAlpha = 1;
      }
      circle(ctx, x, y, 13, colors.copper);
      rect(ctx, x - 6, y - 1.25, 12, 2.5, colors.page);
      rect(ctx, x - 1.25, y - 6, 2.5, 12, colors.page);
    });
    for (const electron of lane.electrons) {
      const x = electron.x + 2 * Math.sin(electron.phase * 13);
      const y = 72 + 8 * Math.sin(electron.phase * 1.7) + 2 * Math.cos(electron.phase * 11);
      for (let box = 0; box < boxes; box++) {
        energyBox(ctx, x - 4 + (box - (boxes - 1) / 2) * 9, y - 18, 8);
      }
      circle(ctx, x, y, 7, colors.glow, colors.copper);
      rect(ctx, x - 3, y - 1, 6, 2, "#6b3215");
    }
  }

  function moveElectrons(lane, seconds) {
    for (const ion of lane.ions) ion.flash = Math.max(0, ion.flash - seconds * 3);
    for (const electron of lane.electrons) {
      electron.phase += seconds;
      electron.x += ELECTRON_SPEED * lane.amps * seconds;
      if (electron.x > lane.width) {
        electron.x -= lane.width;
        lane.delivered += lane.boxes;
      }
      if (Math.random() < seconds * 2) {
        const near = lane.ions.filter((ion) => Math.abs(ion.x - electron.x) < 34);
        if (near.length) near[Math.floor(Math.random() * near.length)].flash = 1;
      }
    }
  }

  function moveVehicles(seconds) {
    distance += VEHICLE_SPEED * seconds;
    for (const lane of lanes) {
      lane.delivered = Math.floor(distance / (lane.boxes * BOX_GAP)) * lane.boxes;
    }
  }

  function draw() {
    for (const lane of lanes) {
      if (view === "vehicles") drawRoad(lane);
      else drawWire(lane, lastTime / 1000);
      document.getElementById(lane.id + "-delivered").textContent = lane.delivered;
    }
  }

  function frame(time) {
    if (!playing || !visible) {
      running = false;
      return;
    }
    const seconds = Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;
    if (view === "vehicles") moveVehicles(seconds);
    else for (const lane of lanes) moveElectrons(lane, seconds);
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || !playing || !visible) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  function restartCount() {
    distance = 0;
    for (const lane of lanes) lane.delivered = 0;
  }

  const format = (number) => number.toLocaleString("en-IN", { maximumFractionDigits: 1 });

  function updateText() {
    const boxes = grid.boxes;
    const heat = grid.amps ** 2; // watts lost in a 1 ohm wire: current x current x 1
    const equals = Number.isInteger(grid.amps * 10) ? "=" : "≈";
    document.getElementById("grid-sums").textContent =
      `${format(boxes * HOME_VOLTS)} V × ${format(grid.amps)} A ${equals} ${format(POWER)} W`;
    document.getElementById("line-volts-value").textContent = format(boxes * HOME_VOLTS) + " V";
    document.getElementById("grid-heat").textContent = format(heat) + " W";
    document.getElementById("grid-heat-bar").style.width = heat + "%";

    const who = view === "electrons" ? "electron" : "vehicle";
    const start = `The blue boxes are energy. On the power line, each ${who} carries ${boxes}. At home, each one carries 1.`;
    if (boxes === 1) {
      caption.textContent = `${start} The voltage is the same, so the current and the wasted heat are the same too.`;
    } else if (view === "electrons") {
      caption.textContent = `${start} So the home electrons must drift ${boxes} times faster to deliver the same energy. They hit the ions harder, and that wastes more heat.`;
    } else {
      caption.textContent = `${start} So the home road needs ${boxes} times as many vehicles to deliver the same energy.`;
    }
    viewButton.textContent = view === "electrons" ? "Show vans and bikes" : "Show electrons";
    playButton.textContent = playing ? "Pause" : "Play";
  }

  function readSlider() {
    grid.boxes = Number(slider.value) / HOME_VOLTS;
    grid.amps = HOME_AMPS / grid.boxes;
  }

  slider.addEventListener("input", () => {
    readSlider();
    restartCount();
    updateText();
    draw();
  });
  viewButton.addEventListener("click", () => {
    view = view === "vehicles" ? "electrons" : "vehicles";
    restartCount();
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
