// The message form on /say-hi. The browser loads this file as it is, so it imports nothing.

const looksRight = {
  name: (value) => value !== "",
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  body: (value) => value !== "",
};

export function start(form, { fetch = globalThis.fetch } = {}) {
  if (!form) return;
  const words = JSON.parse(form.dataset.words);
  const button = form.querySelector("button");
  const problem = form.querySelector("[data-problem]");
  const fields = Object.keys(looksRight).map((name) => form.elements.namedItem(name));
  let busy = false;

  const check = (field) => {
    const right = looksRight[field.name](field.value.trim());
    if (right) field.removeAttribute("aria-invalid");
    else field.setAttribute("aria-invalid", "true");
    form.querySelector(`#${field.name}-error`).textContent = right ? "" : words.errors[field.name];
    return right;
  };

  for (const field of fields) {
    // Leaving a field empty is no mistake yet; "Send" checks that.
    field.addEventListener("blur", () => field.value.trim() && check(field));
    field.addEventListener("input", () => field.hasAttribute("aria-invalid") && check(field));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) return wrong[0].focus();

    busy = true;
    problem.hidden = true;
    button.textContent = words.sending;
    button.setAttribute("aria-disabled", "true");
    let status = 0;
    try {
      const answer = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      status = answer.status;
    } catch {
      // Offline, most likely. Handled like any other failure.
    }
    if (status === 200) {
      const sent = form.parentElement.querySelector("[data-sent]");
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
      return;
    }
    problem.querySelector("span").textContent = status === 429 ? words.tooMany : words.failed;
    problem.hidden = false;
    button.textContent = words.send;
    button.removeAttribute("aria-disabled");
    busy = false;
  });
}

start(document.querySelector("[data-say-hi]"));
