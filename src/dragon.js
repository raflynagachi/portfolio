// The dragon game on the home page. The browser loads this file as it is, so it imports nothing.
// Rules: eat chillies, grow longer, don't bite yourself. The edges wrap around.

const COLUMNS = 17;
const ROWS = 9;
const CELL = 12; // drawn pixels per square

const TURNS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYS = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
};

const same = (a, b) => a[0] === b[0] && a[1] === b[1];

function freeSquare(body, random) {
  const free = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLUMNS; x++) if (!body.some((part) => same(part, [x, y]))) free.push([x, y]);
  return free[Math.floor(random() * free.length)];
}

/** The dragon mid-stroll; also the picture shown before anyone plays. Head first. */
export const start = () => ({
  body: [[10, 4], [9, 4], [8, 4], [7, 4], [7, 5], [6, 5], [5, 5], [4, 5], [4, 4], [3, 4]],
  heading: "right",
  chilli: [13, 4],
  eaten: 0,
  fire: 0,
  over: false,
});

const opposite = (a, b) => TURNS[a][0] === -TURNS[b][0] && TURNS[a][1] === -TURNS[b][1];

/** Keeps up to two turns for the coming moves. A key that would change nothing takes no place. */
export function queue(turns, heading, turn) {
  const last = turns.at(-1) ?? heading;
  if (turns.length >= 2 || turn === last || opposite(turn, last)) return turns;
  return [...turns, turn];
}

/** One move. Returns the next state and leaves the old one alone. */
export function step(state, turn = state.heading, random = Math.random) {
  const heading = opposite(turn, state.heading) ? state.heading : turn; // no U-turns
  const [mx, my] = TURNS[heading];
  const [x, y] = state.body[0];
  const head = [(x + mx + COLUMNS) % COLUMNS, (y + my + ROWS) % ROWS];
  const eats = same(head, state.chilli);
  const rest = eats ? state.body : state.body.slice(0, -1);
  if (rest.some((part) => same(part, head))) return { ...state, over: true };
  const body = [head, ...rest];
  const chilli = eats ? freeSquare(body, random) : state.chilli;
  return {
    body,
    heading,
    chilli: chilli ?? [-1, -1],
    eaten: state.eaten + eats,
    fire: eats ? 4 : Math.max(0, state.fire - 1),
    over: !chilli,
  };
}

const COLOURS = {
  g: "#5cab7d", d: "#468a63", c: "#f3dfa2", e: "#20242b", w: "#ffffff",
  r: "#e2605c", p: "#f08a83", o: "#f2a154", y: "#f9d976",
};
// Seen from above and facing right; the lower half mirrors the upper one.
const HEAD = [
  "cc..............",
  ".ccc............",
  "..cccgg.........",
  "..dgggggg.......",
  "ddgggggggggg....",
  ".dgggwwgggggggg.",
  "ddgggwegggggggdg",
  "dggggggggggggggg",
];
const DAZED = HEAD.map((line) => line.replace("ww", "gg").replace("we", "dd"));
const FIRE = ["........", "........", "......o.", "....ooo.", "...ooyo.", "..ooyyyo"];
const CHILLI = [
  "............",
  "........dd..",
  ".......dd...",
  "......rrrr..",
  "......rprr..",
  ".....rrprr..",
  ".....rprr...",
  "....rrrr....",
  "..rrrrr.....",
  ".rrrr.......",
  "............",
  "............",
];
const mirrored = (rows) => [...rows, ...rows.toReversed()];

function painter(canvas) {
  const pen = canvas.getContext("2d");
  let scale = 1;
  const dot = (colour, x, y, w = 1, h = 1) => {
    pen.fillStyle = COLOURS[colour];
    pen.fillRect(x * scale, y * scale, w * scale, h * scale);
  };
  // Turns a picture that faces right towards `heading`.
  const sprite = (rows, [column, row], heading = "right") => {
    const last = rows.length - 1;
    const overhang = (rows.length - CELL) / 2;
    rows.forEach((line, y) =>
      [...line].forEach((colour, x) => {
        if (colour === ".") return;
        const [px, py] = { right: [x, y], left: [last - x, y], down: [last - y, x], up: [y, last - x] }[heading];
        dot(colour, column * CELL + px - overhang, row * CELL + py - overhang);
      }),
    );
  };
  // The side of `from` that touches `to`, also across a wrapped edge.
  const side = (from, to) =>
    Object.values(TURNS).find(([dx, dy]) =>
      same([(from[0] + dx + COLUMNS) % COLUMNS, (from[1] + dy + ROWS) % ROWS], to),
    );
  const limb = (part, [dx, dy], thick) => {
    const inset = (CELL - thick) / 2;
    const [x, y] = [part[0] * CELL, part[1] * CELL];
    dot("g",
      x + (dx < 0 ? 0 : inset),
      y + (dy < 0 ? 0 : inset),
      dx ? CELL - inset : thick,
      dy ? CELL - inset : thick,
    );
  };

  function draw({ body, heading, chilli, fire, over }) {
    pen.clearRect(0, 0, canvas.width, canvas.height);
    if (chilli[0] >= 0) sprite(CHILLI, chilli);
    body.forEach((part, index) => {
      if (index === 0) return;
      const [x, y] = [part[0] * CELL, part[1] * CELL];
      const tail = index === body.length - 1;
      const thick = tail ? 4 : index === body.length - 2 ? 6 : 8;
      limb(part, side(part, body[index - 1]), thick);
      if (tail) return dot("c", x + 4, y + 4, 4, 4);
      limb(part, side(part, body[index + 1]), thick);
      dot(index % 2 ? "d" : "c", x + 5, y + 5, 2, 2);
    });
    sprite(mirrored(over ? DAZED : HEAD), body[0], heading);
    if (fire && !over) {
      const [dx, dy] = TURNS[heading];
      sprite(mirrored(FIRE), [body[0][0] + dx, body[0][1] + dy], heading);
    }
  }

  // Whole device pixels per drawn pixel keep every square square.
  function fit() {
    const ratio = window.devicePixelRatio || 1;
    // On a short screen, such as a phone on its side, leave room for the button below.
    const width = Math.min(canvas.parentElement.clientWidth, ((window.innerHeight - 96) * COLUMNS) / ROWS);
    scale = Math.max(1, Math.floor((width * ratio) / (COLUMNS * CELL)));
    canvas.width = COLUMNS * CELL * scale;
    canvas.height = ROWS * CELL * scale;
    canvas.style.width = `${canvas.width / ratio}px`;
  }
  return { draw, fit };
}

function play(root) {
  const canvas = root.querySelector("canvas");
  const button = root.querySelector("button");
  const status = root.querySelector("[role=status]");
  const words = JSON.parse(root.dataset.words);
  const { draw, fit } = painter(canvas);

  let state = start();
  let turns = [];
  let timer = 0;
  let diedAt = -Infinity;
  let best = 0;
  try {
    best = Number(localStorage.dragon) || 0;
  } catch {
    // Storage can be blocked; the game works without a best score.
  }

  const score = () => `${words.eaten}: ${state.eaten}${best ? ` · ${words.best}: ${best}` : ""}`;

  function pause() {
    clearTimeout(timer);
    timer = 0;
    turns = [];
    root.classList.remove("is-playing");
    button.textContent = state.over ? words.again : words.resume;
  }

  function tick() {
    state = step(state, turns.shift());
    draw(state);
    if (state.over) {
      best = Math.max(best, state.eaten);
      try {
        localStorage.dragon = best;
      } catch {
        // See above.
      }
      pause();
      diedAt = performance.now();
      root.classList.add("is-over");
      status.textContent = `${words.over} ${score()}`;
      return;
    }
    status.textContent = score();
    timer = setTimeout(tick, Math.max(90, 170 - state.eaten * 3));
  }

  function run() {
    const resuming = !state.over && root.dataset.started;
    if (state.over) state = start();
    root.dataset.started = "true";
    root.classList.remove("is-over");
    root.classList.add("is-playing");
    button.textContent = words.pause;
    // A short breath after a pause, so there is time to look before it moves.
    if (resuming) timer = setTimeout(tick, 500);
    else tick();
  }

  const turn = (heading) => {
    turns = queue(turns, state.heading, heading);
  };

  button.addEventListener("click", () => (timer ? pause() : run()));
  // A held Enter would otherwise pause and resume over and over.
  button.addEventListener("keydown", (event) => event.repeat && event.preventDefault());
  addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const heading = KEYS[event.key] ?? KEYS[event.key.toLowerCase()];
    if (!timer) {
      // Keys still being pressed as the game ends shouldn't scroll the page away.
      if (heading && performance.now() - diedAt < 1000) event.preventDefault();
      return;
    }
    if (event.key === "Escape") return pause();
    if (!heading) return;
    event.preventDefault();
    turn(heading);
  });

  // Swipes turn as soon as the finger has moved far enough, so one stroke can turn twice.
  let from = null;
  canvas.addEventListener("pointerdown", (event) => {
    from = [event.clientX, event.clientY];
    if (timer) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!from || !timer) return;
    const [dx, dy] = [event.clientX - from[0], event.clientY - from[1]];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
    from = [event.clientX, event.clientY];
  });
  for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => (from = null));

  addEventListener("blur", () => timer && pause());
  document.addEventListener("visibilitychange", () => document.hidden && timer && pause());
  new ResizeObserver(() => {
    fit();
    draw(state);
  }).observe(canvas.parentElement);
}

const root = globalThis.document?.querySelector(".dragon");
if (root) play(root);
