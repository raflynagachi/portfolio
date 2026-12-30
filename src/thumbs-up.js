// The thumbs up on projects and blog posts. The browser loads this file as it is, so it imports nothing.
// The server only tells counts worth showing; a small one comes back as 0.

const API = "/api/thumbs-up";

// What this browser remembers: its made-up id, and what it gave a thumbs up. Forgotten when storage is blocked.
function remember(storage) {
  let state = { visitor: crypto.randomUUID(), given: [] };
  try {
    state = JSON.parse(storage()["thumbs-up"]);
  } catch {
    // Nothing saved yet.
  }
  return {
    visitor: state.visitor,
    has: (subject) => state.given.includes(subject),
    set(subject, given) {
      state.given = state.given.filter((each) => each !== subject).concat(given ? subject : []);
      try {
        storage()["thumbs-up"] = JSON.stringify(state);
      } catch {
        // It still works until the page closes.
      }
    },
  };
}

export async function start(buttons, { fetch = globalThis.fetch, storage = () => localStorage } = {}) {
  if (!buttons.length) return;
  const query = new URLSearchParams([...buttons].map((button) => ["subject", button.dataset.thumbsUp]));
  let counts;
  try {
    const answer = await fetch(`${API}?${query}`);
    if (!answer.ok) return;
    ({ counts } = await answer.json());
  } catch {
    return; // The buttons stay hidden.
  }

  const memory = remember(storage);
  for (const button of buttons) {
    const subject = button.dataset.thumbsUp;
    const words = JSON.parse(button.dataset.words);
    let busy = false;

    const show = (given, count, label = given ? words.thanks : words.ask) => {
      button.setAttribute("aria-pressed", given);
      button.querySelector("[data-label]").textContent = label;
      button.querySelector("[data-count]").textContent = count || "";
    };
    let count = counts[subject];
    show(memory.has(subject), count);
    button.dataset.ready = "";

    button.addEventListener("click", async () => {
      if (busy) return;
      busy = true;
      const given = !memory.has(subject);
      show(given, count);
      try {
        const answer = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject, visitor: memory.visitor, given }),
        });
        if (!answer.ok) throw new Error(answer.status);
        ({ count } = await answer.json());
        memory.set(subject, given);
        show(given, count);
      } catch {
        show(!given, count, words.failed);
      }
      busy = false;
    });
  }
}

start(document.querySelectorAll("[data-thumbs-up]"));
