// Interactive diagram of an electric field, a magnetic field around a wire,
// and the Lorentz force on a current-carrying wire.
// Tabs 2 and 3 use conventional current (+ to −) with standard right-hand rules.
(() => {
  const box = document.getElementById("fields-demo");
  if (!box) return;
  const svg = box.querySelector("svg");
  const slider = document.getElementById("fields-slider");
  const sliderLabel = document.getElementById("fields-slider-label");
  const swapButton = document.getElementById("fields-swap");
  const resetButton = document.getElementById("fields-reset");
  const caption = document.getElementById("fields-caption");
  const tabs = [...box.querySelectorAll("[data-tab]")];

  const WIDTH = 360;
  const HEIGHT = 300;
  const CENTER_X = WIDTH / 2;
  const CENTER_Y = HEIGHT / 2;
  const TOUCHING = 42;
  const STEP = 1 / 60;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let amount = 6; // relative charge (Tab 1) or current in amps (Tabs 2 & 3)
  let scene;
  let visible = false;
  let running = false;
  let lastTime = 0;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function add(tag, attributes, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (text) node.textContent = text;
    svg.append(node);
    return node;
  }

  function arrow(x1, y1, x2, y2, head) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const side = (turn) =>
      `${x2 - head * Math.cos(angle + turn)} ${y2 - head * Math.sin(angle + turn)}`;
    return `M${x1} ${y1}L${x2} ${y2}M${side(0.6)}L${x2} ${y2}L${side(-0.6)}`;
  }

  const moveTo = (node, x, y, turn = 0) =>
    node.setAttribute("transform", `translate(${x} ${y}) rotate(${turn})`);

  // Wire end-on view. Dot = conventional current towards you; cross = away.
  function addWire() {
    const wire = { body: add("circle", { class: "proton", r: 20 }), mark: add("path", { class: "sign" }) };
    wire.update = () => {
      const marks = { 1: "M0 0h0.01", 0: "", "-1": "M-7 -7L7 7M7 -7L-7 7" };
      wire.mark.setAttribute("d", marks[Math.sign(amount)]);
      wire.mark.setAttribute("class", amount > 0 ? "sign dot" : "sign");
      wire.body.setAttribute("class", amount ? "proton" : "neutron");
    };
    wire.move = (x, y) => {
      moveTo(wire.body, x, y);
      moveTo(wire.mark, x, y);
    };
    return wire;
  }

  const describeCurrent = () =>
    amount === 0 ? "0 A" : `${Math.abs(amount)} A, ${amount > 0 ? "towards you" : "away from you"}`;

  function electricScene() {
    const arrows = [];
    for (let x = 30; x < WIDTH; x += 60) {
      for (let y = 30; y < HEIGHT; y += 48) {
        const distance = Math.hypot(x - CENTER_X, y - CENTER_Y);
        if (distance > 45) arrows.push({ x, y, distance, node: add("path", { class: "electric" }) });
      }
    }
    const middle = add("circle", { cx: CENTER_X, cy: CENTER_Y, r: 26 });
    const middleSign = add("path", { class: "sign" });
    const force = add("path", { class: "force" });
    const ball = add("g", { class: "draggable" });
    const electron = { x: 300, y: 54, held: false };
    ball.append(
      add("circle", { class: "grab-area", r: 30 }),
      add("circle", { class: "electron-ring", r: 15 }),
      add("path", { class: "sign", d: "M-7 0H7", "stroke-width": 3 }),
    );

    const drag = (event) => {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        svg.getScreenCTM().inverse(),
      );
      electron.x = clamp(point.x, 16, WIDTH - 16);
      electron.y = clamp(point.y, 16, HEIGHT - 16);
    };
    ball.addEventListener("pointerdown", (event) => {
      electron.held = true;
      ball.setPointerCapture(event.pointerId);
      drag(event);
    });
    ball.addEventListener("pointermove", (event) => electron.held && drag(event));
    for (const name of ["pointerup", "pointercancel"]) {
      ball.addEventListener(name, () => (electron.held = false));
    }

    return {
      reset() {
        electron.x = 300;
        electron.y = 54;
        electron.held = false;
      },
      update() {
        sliderLabel.innerHTML = `<b>Source charge: ${amount > 0 ? "+" : amount < 0 ? "−" : ""}${Math.abs(amount)} (relative units)</b> Left is −, right is +`;
        caption.textContent =
          amount > 0
            ? electron.stuck
              ? "The − electron is pulled right up against the + source charge (red arrow stops at contact). Drag it away or click Reset electron to test the weaker pull at a distance."
              : "Blue arrows show the electric field (pointing away from +). It pulls the negative electron in; red shows the force. Drag the electron farther away to see the force drop with distance."
            : amount < 0
              ? "The source charge is now negative, so the electric field points inward and the force pushes the negative electron away."
              : "Zero charge in the center: no electric field and no force on the electron.";
        middle.setAttribute("class", amount > 0 ? "proton" : amount < 0 ? "electron" : "neutron");
        const sign = amount ? `M${CENTER_X - 10} ${CENTER_Y}h20` : "";
        middleSign.setAttribute("d", sign + (amount > 0 ? `M${CENTER_X} ${CENTER_Y - 10}v20` : ""));
        for (const { x, y, distance, node } of arrows) {
          const size = Math.min(40, (Math.abs(amount) * 10000) / distance ** 2 + 8) / 2;
          const reach = (Math.sign(amount) * size) / distance;
          const dx = (x - CENTER_X) * reach;
          const dy = (y - CENTER_Y) * reach;
          node.setAttribute("d", amount ? arrow(x - dx, y - dy, x + dx, y + dy, 7) : "");
        }
      },
      step() {
        let dx = electron.x - CENTER_X;
        let dy = electron.y - CENTER_Y;
        let distance = Math.hypot(dx, dy);
        if (distance < 1) [dx, dy, distance] = [1, 0, 1];
        const away = [dx / distance, dy / distance];
        const push = (-amount * 9000) / Math.max(distance, TOUCHING) ** 2;
        if (!electron.held) distance += clamp(push * 0.2, -3, 3);
        distance = Math.max(TOUCHING, distance);
        electron.x = clamp(CENTER_X + away[0] * distance, 16, WIDTH - 16);
        electron.y = clamp(CENTER_Y + away[1] * distance, 16, HEIGHT - 16);
        electron.away = away;
        electron.push = push;
        const wasStuck = electron.stuck;
        electron.stuck = distance <= TOUCHING && push < 0;
        if (electron.stuck !== wasStuck) this.update();
      },
      draw() {
        const { x, y, away, push, stuck } = electron;
        moveTo(ball, x, y);
        const size = Math.sign(push) * Math.min(60, 24 + Math.abs(push) * 6);
        force.setAttribute(
          "d",
          push && !stuck ? arrow(x, y, x + away[0] * size, y + away[1] * size, 10) : "",
        );
      },
    };
  }

  function magneticScene() {
    const needles = [];
    for (const [radius, count] of [[62, 6], [115, 10]]) {
      add("circle", { class: "orbit", cx: CENTER_X, cy: CENTER_Y, r: radius });
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * 2 * Math.PI;
        const x = CENTER_X + radius * Math.cos(angle);
        const y = CENTER_Y + radius * Math.sin(angle);
        add("circle", { class: "house", cx: x, cy: y, r: 18 });
        const node = add("g", {});
        node.append(
          add("path", { class: "north", d: "M15 0L0 -5V5Z" }),
          add("path", { class: "south", d: "M-15 0L0 -5V5Z" }),
        );
        needles.push({ x, y, radius, node, angle: -90, speed: 0 });
      }
    }
    const wire = addWire();
    wire.move(CENTER_X, CENTER_Y);

    return {
      update() {
        wire.update();
        sliderLabel.innerHTML = `<b>Conventional current: ${describeCurrent()}</b> Left is away, right is towards you`;
        caption.textContent = amount
          ? `Cut end of a wire using conventional current (+ to −). Compasses align with the circular magnetic field around it (right-hand rule: thumb along current, fingers curl with field). ${
              amount > 0
                ? "Dot (•) = current towards you (counter-clockwise)."
                : "Cross (×) = current away from you (clockwise)."
            }`
          : "0 A: no current, so no wire magnetic field. Every compass just points north (Earth's weak field).";
      },
      step() {
        for (const needle of needles) {
          const field = (amount * 30) / needle.radius ** 2;
          const fieldX = (needle.y - CENTER_Y) * field;
          const fieldY = -(needle.x - CENTER_X) * field - 0.5;
          const target = (Math.atan2(fieldY, fieldX) * 180) / Math.PI;
          const turn = ((((target - needle.angle) % 360) + 540) % 360) - 180;
          needle.speed = (needle.speed + turn * 0.02) * 0.88;
          needle.angle += needle.speed;
        }
      },
      draw() {
        for (const { node, x, y, angle } of needles) moveTo(node, x, y, angle);
      },
    };
  }

  function forceScene() {
    const field = add("path", { class: "magnetic" });
    const magnets = [10, 290].map((x) => ({
      block: add("rect", { x, y: 45, width: 60, height: 210, rx: 6 }),
      letter: add("text", { class: "magnet-letter", x: x + 30, y: 160, "text-anchor": "middle" }),
    }));
    const force = add("path", { class: "force" });
    const wire = addWire();
    let northIsLeft = true;
    let offset = 0;
    let speed = 0;
    const push = () => amount * (northIsLeft ? 1 : -1);

    return {
      swap() {
        northIsLeft = !northIsLeft;
      },
      update() {
        wire.update();
        sliderLabel.innerHTML = `<b>Conventional current: ${describeCurrent()}</b> Left is away, right is towards you`;
        caption.textContent = amount
          ? `Purple arrows show the magnets' field (N → S). With conventional current flowing in that field, the wire feels a sideways magnetic force pushing it ${push() > 0 ? "up" : "down"} (red arrow).`
          : "Magnets are still there, but current is 0 A, so the magnetic force on the wire is zero.";
        magnets.forEach(({ block, letter }, i) => {
          const north = (i === 0) === northIsLeft;
          block.setAttribute("class", north ? "north" : "south");
          letter.textContent = north ? "N" : "S";
        });
        let lines = "";
        for (let y = 70; y <= 230; y += 40) {
          lines += northIsLeft ? arrow(78, y, 282, y, 9) : arrow(282, y, 78, y, 9);
        }
        field.setAttribute("d", lines);
      },
      step() {
        speed = (speed + (-push() * 6 - offset) * 0.02) * 0.92;
        offset += speed;
      },
      draw() {
        const y = CENTER_Y + offset;
        wire.move(CENTER_X, y);
        const up = Math.sign(push());
        force.setAttribute(
          "d",
          up ? arrow(CENTER_X, y - up * 22, CENTER_X, y - up * (36 + Math.abs(amount) * 2.4), 10) : "",
        );
      },
    };
  }

  const scenes = [electricScene, magneticScene, forceScene];

  function show(index) {
    amount = 6;
    slider.value = amount;
    svg.replaceChildren();
    scene = scenes[index]();
    tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", i === index));
    swapButton.hidden = !scene.swap;
    if (resetButton) resetButton.hidden = !scene.reset;
    refresh();
  }

  function refresh() {
    scene.update();
    scene.step();
    scene.draw();
  }

  function frame(time) {
    if (!visible) {
      running = false;
      return;
    }
    let steps = Math.min(5, Math.floor((time - lastTime) / 1000 / STEP));
    if (steps > 0) lastTime = steps === 5 ? time : lastTime + steps * STEP * 1000;
    if (calm && steps > 0) steps = 300;
    for (let i = 0; i < steps; i++) scene.step();
    scene.draw();
    requestAnimationFrame(frame);
  }

  tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i)));
  slider.addEventListener("input", () => {
    amount = Number(slider.value);
    refresh();
  });
  swapButton.addEventListener("click", () => {
    scene.swap();
    refresh();
  });
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      if (scene.reset) {
        scene.reset();
        refresh();
      }
    });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible || running) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }).observe(box);

  show(0);
})();
