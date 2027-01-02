// Glossary data + slideover drawer + clean inline term linker.
// Each term leads with a plain-English meaning ("short") followed by
// a simple, accurate explanation of what actually happens ("detail").
(() => {
  const GROUPS = [
    "Charge & fields",
    "Circuits & measurements",
    "Atoms & materials",
    "AC & power grids",
  ];

  const TERMS = [
    // --- Charge & fields ---
    {
      id: "charge",
      title: "Charge",
      symbol: "q",
      unit: "coulomb (C)",
      group: "Charge & fields",
      match: ["electric charge", "charges?"],
      short: "A built-in + or − property on tiny particles that makes them pull or push each other.",
      detail:
        "You can't hold pure charge by itself—it always lives on a particle (just like mass does). Protons are +, electrons are −, and neutrons are 0. Opposites attract; likes repel.",
      related: ["coulomb", "electric-field", "electric-force", "current"],
    },
    {
      id: "coulomb",
      title: "Coulomb",
      symbol: "C",
      group: "Charge & fields",
      match: ["coulombs?"],
      short: "A standard bundle of about 6.24 billion billion (6.24 × 10¹⁸) electrons.",
      detail:
        "One electron is way too tiny to count one by one, so circuits group them into coulombs. That makes flow easy to measure: 1 amp = 1 coulomb passing a spot per second.",
      related: ["charge", "amp", "current", "voltage"],
    },
    {
      id: "electric-field",
      title: "Electric field",
      symbol: "E",
      unit: "V/m (or N/C)",
      group: "Charge & fields",
      match: ["electric fields?"],
      short: "The invisible push-or-pull zone around any charge—even when nothing else is nearby.",
      detail:
        "It describes how strong the push would be on a charge placed at that spot. Inside a wire, a battery's voltage creates the electric field that pushes free electrons along.",
      related: ["electric-force", "voltage", "charge", "electromagnetic-field"],
    },
    {
      id: "electric-force",
      title: "Electric force",
      symbol: "F",
      unit: "newton (N)",
      group: "Charge & fields",
      match: ["electric force"],
      short: "The actual push or pull felt when a second charge sits inside an electric field.",
      detail:
        "Formula: F = q × E. One charge alone makes a field; a second charge placed in it feels the force. Opposites pull together, likes push apart, and a neutral neutron (q = 0) feels nothing.",
      related: ["electric-field", "charge", "magnetic-force"],
    },
    {
      id: "magnetic-field",
      title: "Magnetic field",
      symbol: "B",
      unit: "tesla (T)",
      group: "Charge & fields",
      match: ["magnetic fields?"],
      short: "An invisible zone around a magnet—or around any wire with current flowing through it.",
      detail:
        "When charges drift together along a wire, a magnetic field circles around the wire. Unlike an electric field, it has no effect on a charge sitting completely still.",
      related: ["magnetic-force", "current", "electromagnetic-field"],
    },
    {
      id: "magnetic-force",
      title: "Magnetic force",
      symbol: "F",
      unit: "newton (N)",
      group: "Charge & fields",
      match: ["magnetic force", "sideways force", "sideways push"],
      short: "A sideways push on a moving charge (or a wire with current) inside a magnetic field.",
      detail:
        "If nothing is moving, there is zero magnetic force. When current flows through a wire placed between magnets, this sideways push moves the wire—that's how electric motors spin.",
      related: ["magnetic-field", "electric-force", "conventional-current"],
    },
    {
      id: "electromagnetic-field",
      title: "Electromagnetic field",
      group: "Charge & fields",
      match: ["electromagnetic field"],
      short: "The electric field and the magnetic field together.",
      detail:
        "Still charges make an electric field. Moving charges make both an electric and a magnetic field. (Note: 'EMF' is sometimes short for this, and sometimes for ideal voltage—so spelling it out avoids confusion.)",
      related: ["electric-field", "magnetic-field", "emf"],
    },
    {
      id: "emf",
      title: "EMF (electromotive force)",
      unit: "volt (V)",
      group: "Charge & fields",
      match: ["\\bemf\\b"],
      short: "An older name for the ideal push (voltage) a battery or generator gives.",
      detail:
        "Even though it says 'force', it's measured in volts—not newtons. Because 'EMF' can also mean 'electromagnetic field', these notes just say 'voltage' in the beginner lessons.",
      related: ["voltage", "electromagnetic-field"],
    },

    // --- Circuits & measurements ---
    {
      id: "voltage",
      title: "Voltage",
      symbol: "V",
      unit: "volt (V)",
      group: "Circuits & measurements",
      match: ["voltage(?: difference)?", "potential difference"],
      short: "The electrical push between two points.",
      detail:
        "More accurately, it's how much energy each coulomb of charge gets (or loses) between two spots: 1 V = 1 joule per coulomb. A 9 V battery keeps its + end 9 V higher than its − end.",
      related: ["electric-field", "coulomb", "current", "ohms-law"],
    },
    {
      id: "current",
      title: "Current",
      symbol: "I",
      unit: "amp (A)",
      group: "Circuits & measurements",
      match: ["current"],
      short: "How much charge flows past a spot every second.",
      detail:
        "Any moving charged particle counts: free electrons in metal wires, ions in salty water or your body, or electrons and empty spots ('holes') inside silicon chips. Measured in amps (A).",
      related: ["amp", "coulomb", "conventional-current", "electron-flow"],
    },
    {
      id: "amp",
      title: "Amp (ampere)",
      symbol: "A",
      group: "Circuits & measurements",
      match: ["amps?", "amperes?"],
      short: "The unit used to measure current (flow per second).",
      detail:
        "Current is what you measure; amp is its unit (like distance and km). 1 A means 1 coulomb passes every second. Small circuits often use milliamps (mA): 1 A = 1,000 mA.",
      related: ["current", "coulomb"],
    },
    {
      id: "conventional-current",
      title: "Conventional current",
      group: "Circuits & measurements",
      match: ["conventional current"],
      short: "The standard direction we draw current on diagrams: from + to −.",
      detail:
        "People picked this direction before electrons were discovered. Every circuit diagram, chip datasheet, and right-hand rule still uses it.",
      related: ["electron-flow", "current"],
    },
    {
      id: "electron-flow",
      title: "Electron flow",
      group: "Circuits & measurements",
      match: ["electron flow"],
      short: "The real direction electrons drift inside wires: from − to +.",
      detail:
        "Because electrons are negative, the − end pushes them away and the + end pulls them in—the opposite of conventional current. Our zoomed-in wire animations show electron flow.",
      related: ["conventional-current", "free-electron", "current"],
    },
    {
      id: "resistance",
      title: "Resistance",
      symbol: "R",
      unit: "ohm (Ω)",
      group: "Circuits & measurements",
      match: ["resistance"],
      short: "How hard it is for electrons to get through a material.",
      detail:
        "As electrons drift, they bump into fixed atoms/ions. More bumping = higher resistance = slower flow and more heat. Measured in ohms (Ω).",
      related: ["ohm", "ohms-law", "power"],
    },
    {
      id: "ohm",
      title: "Ohm",
      symbol: "Ω",
      group: "Circuits & measurements",
      match: ["ohms?"],
      short: "The unit used to measure resistance.",
      detail:
        "A 1 Ω resistor lets 1 A flow when pushed by 1 V (R = V ÷ I). Higher ohms means harder to push current through.",
      related: ["resistance", "ohms-law"],
    },
    {
      id: "ohms-law",
      title: "Ohm's law",
      symbol: "I = V ÷ R",
      group: "Circuits & measurements",
      match: ["ohm's law"],
      short: "Flow = push ÷ resistance (I = V ÷ R).",
      detail:
        "Bigger voltage gives more current. Bigger resistance gives less current. You can rearrange it as V = I × R (to find voltage drop) or R = V ÷ I.",
      related: ["voltage", "current", "resistance", "power"],
    },
    {
      id: "power",
      title: "Power",
      symbol: "P",
      unit: "watt (W)",
      group: "Circuits & measurements",
      match: ["power"],
      short: "How fast electrical energy is turned into heat, light, or motion.",
      detail:
        "Formula: P = V × I (push × flow). In a wire or resistor with resistance R, heat loss is P = I² × R—so doubling current makes 4× as much heat.",
      related: ["voltage", "current", "resistance"],
    },
    {
      id: "watt",
      title: "Watt",
      symbol: "W",
      group: "Circuits & measurements",
      match: ["watts?"],
      short: "The unit of power: 1 watt = 1 joule of energy used per second.",
      detail:
        "A 2,300 W room heater turns 2,300 joules of electrical energy into heat every single second.",
      related: ["power"],
    },
    {
      id: "closed-loop",
      title: "Closed loop",
      group: "Circuits & measurements",
      match: ["closed loops?"],
      short: "A complete, unbroken path from one end of a battery/source, through a part, and back to the other end.",
      detail:
        "Current only keeps flowing when the loop is complete with no gaps.",
      related: ["open-loop", "short-circuit", "load"],
    },
    {
      id: "open-loop",
      title: "Open loop (open circuit)",
      group: "Circuits & measurements",
      match: ["open loops?", "open circuits?"],
      short: "A broken path—there's a gap (usually air) so current stops completely.",
      detail:
        "The voltage (push) is still waiting at the gap, but current is 0 A because air blocks electrons. A multimeter reads OL.",
      related: ["closed-loop", "insulator", "ol"],
    },
    {
      id: "short-circuit",
      title: "Short circuit",
      group: "Circuits & measurements",
      match: ["short circuits?"],
      short: "Connecting + straight to − with almost no resistance in between.",
      detail:
        "With tiny R in I = V ÷ R, a huge current rushes through—making wires overheat, spark, or damage the battery.",
      related: ["load", "ohms-law", "resistance"],
    },
    {
      id: "load",
      title: "Load",
      group: "Circuits & measurements",
      match: ["loads?"],
      short: "The part in a circuit that uses the electricity (like a bulb, heater, motor, or chip).",
      detail:
        "The load provides resistance, which controls how much current flows from the battery or socket.",
      related: ["short-circuit", "closed-loop", "resistance"],
    },
    {
      id: "series",
      title: "Series circuit",
      group: "Circuits & measurements",
      match: ["series"],
      short: "Parts connected one after another in a single loop.",
      detail:
        "The same current flows through every part. Their resistances add up, and they share the battery's voltage between them.",
      related: ["parallel", "voltage", "resistance"],
    },
    {
      id: "parallel",
      title: "Parallel circuit",
      group: "Circuits & measurements",
      match: ["parallel"],
      short: "Parts connected on separate branches, each straight across the + and − lines.",
      detail:
        "Every branch gets the full voltage, so adding a lamp doesn't dim the others. Total current is the sum of all branches. Homes are wired in parallel.",
      related: ["series", "voltage", "current"],
    },
    {
      id: "multimeter",
      title: "Multimeter",
      group: "Circuits & measurements",
      match: ["multimeter"],
      short: "A handheld tester that measures voltage (V), current (A), and resistance (Ω).",
      detail:
        "Always turn power off before checking resistance, because the meter sends its own tiny test current through the part.",
      related: ["ol", "resistance"],
    },
    {
      id: "ol",
      title: "OL (open loop / overload)",
      group: "Circuits & measurements",
      match: ["\\bol\\b"],
      short: "A multimeter reading meaning the path is broken (infinite resistance).",
      detail:
        "When testing a wire or bulb filament, OL means electricity can't get through—there's a break inside.",
      related: ["multimeter", "open-loop"],
    },

    // --- Atoms & materials ---
    {
      id: "atom",
      title: "Atom",
      group: "Atoms & materials",
      match: ["atoms?"],
      short: "The tiny building block everything is made of.",
      detail:
        "Made of protons (+), neutrons (0), and electrons (−). A normal atom has equal numbers of + and −, so it balances to zero charge.",
      related: ["nucleus", "proton", "neutron", "electron", "ion"],
    },
    {
      id: "nucleus",
      title: "Nucleus",
      group: "Atoms & materials",
      match: ["nucleus"],
      short: "The heavy center of an atom holding the protons and neutrons.",
      detail:
        "In solid wires, the nucleus stays locked in place—it never flows down the wire.",
      related: ["proton", "neutron", "atom"],
    },
    {
      id: "proton",
      title: "Proton",
      symbol: "+",
      group: "Atoms & materials",
      match: ["protons?"],
      short: "The positive (+) particle sitting in the middle of an atom.",
      detail:
        "Its count tells you what element the atom is (copper has 29 protons; silicon has 14). Protons don't move in solid wires.",
      related: ["nucleus", "electron", "charge"],
    },
    {
      id: "neutron",
      title: "Neutron",
      symbol: "0",
      group: "Atoms & materials",
      match: ["neutrons?"],
      short: "The neutral (no-charge) particle sitting in the middle of an atom.",
      detail:
        "It adds weight to the atom and helps hold the center together, but feels zero electric push or pull.",
      related: ["nucleus", "proton", "charge"],
    },
    {
      id: "electron",
      title: "Electron",
      symbol: "e⁻",
      group: "Atoms & materials",
      match: ["electrons?"],
      short: "The tiny negative (−) particle around the outside of an atom.",
      detail:
        "Electrons are very light. In metals, outer electrons can break free and drift down the wire—that's electric current.",
      related: ["free-electron", "valence-shell", "charge", "coulomb"],
    },
    {
      id: "shell",
      title: "Shell (energy layer)",
      group: "Atoms & materials",
      match: ["shells?"],
      short: "A layer around the atom's center where electrons are allowed to sit.",
      detail:
        "Electrons don't actually spin in circles like planets—they spread out like a fuzzy cloud in set layers. We draw flat rings just to count them.",
      related: ["valence-shell", "electron"],
    },
    {
      id: "valence-shell",
      title: "Valence shell & valence electrons",
      group: "Atoms & materials",
      match: ["valence shell", "valence electrons?"],
      short: "The outermost layer of electrons around an atom.",
      detail:
        "These outer electrons decide how well a material carries electricity. Copper has 1 loose one (conductor). Silicon has 4 shared with neighbors (semiconductor).",
      related: ["shell", "free-electron", "conductivity"],
    },
    {
      id: "free-electron",
      title: "Free electron",
      group: "Atoms & materials",
      match: ["free electrons?"],
      short: "An outer electron that isn't tightly tied to one atom and can wander through a metal.",
      detail:
        "Copper wires are always full of free electrons—even lying in a drawer. A battery simply gives them a nudge all in the same direction.",
      related: ["electron", "conductor", "ion"],
    },
    {
      id: "ion",
      title: "Ion",
      group: "Atoms & materials",
      match: ["ions?"],
      short: "An atom that lost or gained electrons, so it's no longer balanced (net + or −).",
      detail:
        "When copper loses 1 electron, a positive Cu⁺ ion stays fixed in the wire. In salty water or your body, both + and − ions can drift and carry current.",
      related: ["atom", "charge", "current"],
    },
    {
      id: "conductivity",
      title: "Conductivity",
      group: "Atoms & materials",
      match: ["conductivity"],
      short: "How easily electricity can move through a material.",
      detail:
        "High in metals like copper (lots of free electrons). Very low in plastic or rubber (electrons locked tight). Controllable in silicon.",
      related: ["conductor", "insulator", "semiconductor"],
    },
    {
      id: "conductor",
      title: "Conductor",
      group: "Atoms & materials",
      match: ["conductors?"],
      short: "A material that lets current flow easily (like copper or aluminium).",
      detail:
        "Conductors have plenty of free electrons ready to move when a voltage is applied.",
      related: ["insulator", "semiconductor", "free-electron"],
    },
    {
      id: "insulator",
      title: "Insulator",
      group: "Atoms & materials",
      match: ["insulators?"],
      short: "A material that blocks normal current (like plastic, rubber, glass, or dry air).",
      detail:
        "Its outer electrons are locked tightly between atoms. Only an extreme voltage (like lightning) can force current through it.",
      related: ["conductor", "semiconductor", "open-loop"],
    },
    {
      id: "semiconductor",
      title: "Semiconductor",
      group: "Atoms & materials",
      match: ["semiconductors?"],
      short: "A material (like silicon) that sits between conductor and insulator—and can be switched.",
      detail:
        "Pure silicon barely conducts on its own. By adding trace atoms (doping) and using electric fields, engineers make tiny regions switch on and off inside chips.",
      related: ["doping", "transistor", "valence-shell"],
    },
    {
      id: "doping",
      title: "Doping",
      group: "Atoms & materials",
      match: ["doping"],
      short: "Mixing a tiny pinch of another element into pure silicon to change how it conducts.",
      detail:
        "Atoms with 5 outer electrons add extra free electrons. Atoms with 3 outer electrons leave empty spots ('holes') that act like moving + charges.",
      related: ["semiconductor", "transistor"],
    },
    {
      id: "transistor",
      title: "Transistor",
      group: "Atoms & materials",
      match: ["transistors?"],
      short: "A microscopic switch made from silicon, turned on and off by a tiny voltage.",
      detail:
        "In modern chips (MOSFETs), a voltage creates an electric field that opens or closes a conducting path in silicon. Computer chips pack billions of these together.",
      related: ["semiconductor", "doping", "electric-field"],
    },

    // --- AC & power grids ---
    {
      id: "dc",
      title: "DC (direct current)",
      group: "AC & power grids",
      match: ["\\bdc\\b", "direct current"],
      short: "Electricity that always flows one steady way.",
      detail:
        "Batteries, USB chargers, and the inside of computer chips all use DC.",
      related: ["ac", "current"],
    },
    {
      id: "ac",
      title: "AC (alternating current)",
      group: "AC & power grids",
      match: ["\\bac\\b", "alternating current"],
      short: "Electricity that keeps flipping direction back and forth.",
      detail:
        "Wall sockets supply AC because it works smoothly with transformers for long-distance power lines.",
      related: ["dc", "hertz", "transformer"],
    },
    {
      id: "hertz",
      title: "Hertz (cycles per second)",
      symbol: "Hz",
      group: "AC & power grids",
      match: ["hertz", "\\bhz\\b"],
      short: "How many full back-and-forth cycles happen every second.",
      detail:
        "India's house AC is 50 Hz—50 full cycles each second (so direction flips 100 times per second).",
      related: ["ac"],
    },
    {
      id: "transformer",
      title: "Transformer",
      group: "AC & power grids",
      match: ["transformers?"],
      short: "A device that steps AC voltage up (higher) or down (lower) using wire coils and magnetic fields.",
      detail:
        "Power grids step voltage way up for long trips (so less heat is wasted in wires), then step it down to 230 V near homes.",
      related: ["ac", "power", "magnetic-field"],
    },
  ];

  const byId = Object.fromEntries(TERMS.map((t) => [t.id, t]));

  // --- 1. Build slideover DOM ---
  const backdrop = document.createElement("div");
  backdrop.className = "drawer-backdrop";
  backdrop.hidden = true;

  const drawer = document.createElement("aside");
  drawer.className = "drawer";
  drawer.id = "glossary-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-labelledby", "glossary-title");
  drawer.hidden = true;

  drawer.innerHTML = `
    <div class="drawer-head">
      <div>
        <h2 id="glossary-title">Glossary of terms</h2>
        <p class="drawer-sub">Plain-English meaning first, then what really happens.</p>
      </div>
      <button type="button" class="drawer-close" aria-label="Close glossary">&times;</button>
    </div>
    <div class="drawer-search">
      <input type="search" id="glossary-filter" placeholder="Filter terms (e.g. voltage, charge, field)..." aria-label="Filter glossary terms">
    </div>
    <div class="drawer-body" id="glossary-list"></div>
  `;

  document.body.append(backdrop, drawer);

  const closeBtn = drawer.querySelector(".drawer-close");
  const filterInput = drawer.querySelector("#glossary-filter");
  const listEl = drawer.querySelector("#glossary-list");
  let lastTrigger = null;

  function renderList(query = "", focusId = null) {
    const q = query.trim().toLowerCase();
    listEl.replaceChildren();

    const groupsToShow = GROUPS.map((group) => ({
      group,
      items: TERMS.filter((t) => {
        if (t.group !== group) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          (t.symbol && t.symbol.toLowerCase().includes(q)) ||
          t.short.toLowerCase().includes(q) ||
          (t.detail && t.detail.toLowerCase().includes(q))
        );
      }),
    })).filter((g) => g.items.length > 0);

    if (!groupsToShow.length) {
      const empty = document.createElement("p");
      empty.className = "glossary-empty";
      empty.textContent = `No terms match "${query}".`;
      listEl.append(empty);
      return;
    }

    let focusedCard = null;
    for (const { group, items } of groupsToShow) {
      const heading = document.createElement("h3");
      heading.className = "glossary-group";
      heading.textContent = group;
      listEl.append(heading);

      for (const term of items) {
        const card = document.createElement("section");
        card.className = "glossary-card";
        card.id = "term-" + term.id;
        if (term.id === focusId) {
          card.classList.add("active");
          focusedCard = card;
        }

        const meta = [];
        if (term.symbol) meta.push(`symbol: ${term.symbol}`);
        if (term.unit) meta.push(`unit: ${term.unit}`);

        card.innerHTML = `
          <div class="glossary-card-head">
            <h4>${term.title}</h4>
            ${meta.length ? `<span class="glossary-meta">${meta.join(" · ")}</span>` : ""}
          </div>
          <p class="glossary-short">${term.short}</p>
          ${term.detail ? `<p class="glossary-detail"><b>In reality:</b> ${term.detail}</p>` : ""}
        `;

        if (term.related && term.related.length) {
          const rel = document.createElement("div");
          rel.className = "glossary-related";
          const label = document.createElement("span");
          label.textContent = "Related:";
          rel.append(label);
          for (const relId of term.related) {
            const target = byId[relId];
            if (!target) continue;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = target.title.split(" (")[0];
            btn.addEventListener("click", () => {
              filterInput.value = "";
              openGlossary(relId, lastTrigger);
            });
            rel.append(btn);
          }
          card.append(rel);
        }

        listEl.append(card);
      }
    }

    if (focusedCard) {
      requestAnimationFrame(() => {
        focusedCard.scrollIntoView({ block: "start", behavior: "smooth" });
      });
    } else if (!q) {
      listEl.scrollTop = 0;
    }
  }

  function openGlossary(termId = null, trigger = null) {
    lastTrigger = trigger || document.activeElement;
    filterInput.value = "";
    renderList("", termId);

    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.classList.add("drawer-open");
    requestAnimationFrame(() => {
      backdrop.classList.add("open");
      drawer.classList.add("open");
      if (termId) closeBtn.focus();
      else filterInput.focus();
    });
  }

  function closeGlossary() {
    backdrop.classList.remove("open");
    drawer.classList.remove("open");
    document.body.classList.remove("drawer-open");
    setTimeout(() => {
      if (!drawer.classList.contains("open")) {
        backdrop.hidden = true;
        drawer.hidden = true;
      }
    }, 220);
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  closeBtn.addEventListener("click", closeGlossary);
  backdrop.addEventListener("click", closeGlossary);
  filterInput.addEventListener("input", () => renderList(filterInput.value));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("open")) closeGlossary();
  });

  for (const btn of document.querySelectorAll("[data-open-glossary]")) {
    btn.addEventListener("click", () => openGlossary(btn.dataset.term || null, btn));
  }

  // --- 2. Auto-underline the first occurrence of each term per lesson ---
  const matchers = [];
  for (const term of TERMS) {
    for (const raw of term.match) {
      const expr = raw.includes("\\b") ? raw : `\\b(?:${raw})\\b`;
      matchers.push({ id: term.id, raw, expr });
    }
  }
  matchers.sort((a, b) => b.raw.length - a.raw.length);

  const combined = new RegExp(
    matchers.map((m, i) => `(?<t${i}>${m.expr})`).join("|"),
    "gi",
  );

  const SKIP_TAGS = new Set(["H1", "H2", "H3", "H4", "A", "BUTTON", "CODE", "PRE", "SVG", "SCRIPT", "STYLE", "SUMMARY", "SMALL", "OUTPUT"]);

  function shouldSkip(node) {
    let el = node.parentElement;
    while (el && el.tagName.toUpperCase() !== "ARTICLE") {
      const tag = el.tagName.toUpperCase();
      if (SKIP_TAGS.has(tag) || tag === "FIGURE") return true;
      if (el.namespaceURI === "http://www.w3.org/2000/svg") return true;
      if (
        el.classList.contains("kicker") ||
        el.classList.contains("date") ||
        el.classList.contains("formula") ||
        el.classList.contains("controls")
      ) {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  function linkArticle(article) {
    const seen = new Set();
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (shouldSkip(node)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    for (const node of textNodes) {
      const text = node.nodeValue;
      combined.lastIndex = 0;
      let match;
      let lastEnd = 0;
      let frag = null;

      while ((match = combined.exec(text)) !== null) {
        let termId = null;
        for (let i = 0; i < matchers.length; i++) {
          if (match.groups[`t${i}`] !== undefined) {
            termId = matchers[i].id;
            break;
          }
        }
        if (!termId || seen.has(termId)) continue;
        seen.add(termId);

        if (!frag) frag = document.createDocumentFragment();
        if (match.index > lastEnd) {
          frag.append(document.createTextNode(text.slice(lastEnd, match.index)));
        }

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "term";
        btn.dataset.term = termId;
        btn.title = `Define: ${byId[termId].title}`;
        btn.textContent = match[0];
        btn.addEventListener("click", () => openGlossary(termId, btn));
        frag.append(btn);

        lastEnd = match.index + match[0].length;
      }

      if (frag) {
        if (lastEnd < text.length) frag.append(document.createTextNode(text.slice(lastEnd)));
        node.replaceWith(frag);
      }
    }
  }

  for (const article of document.querySelectorAll("main article")) {
    linkArticle(article);
  }
})();
