const FAMILY_EMAIL = "walking2026within@gmail.com";

const QUESTIONS = [
  { theme: "Attention", text: "What am I taking for granted about the way I am living today?" },
  { theme: "Listening", text: "Where am I speaking when the truer act would be to listen?" },
  { theme: "Desire", text: "What desire is quietly shaping the choices I call ordinary?" },
  { theme: "The other", text: "Whom did I pass by without really seeing?" },
  { theme: "Time", text: "If my time is a gift, what am I doing with it?" },
  { theme: "Encounter", text: "Where am I confusing constant contact with a real meeting of persons?" },
  { theme: "Assumption", text: "Which belief of mine have I stopped being willing to examine?" },
  { theme: "Discernment", text: "Where is fear disguising itself as prudence in my life?" },
  { theme: "Mercy", text: "What would a more generous reading of this person ask of me?" },
  { theme: "Ordinary life", text: "Where is meaning waiting for me in an ordinary hour?" },
  { theme: "Responsibility", text: "What am I building, and whom does it serve?" },
  { theme: "Silence", text: "If I stopped for a few quiet minutes, what question would be waiting?" },
  { theme: "Freedom", text: "What does freedom ask of me beyond what I want in this moment?" },
  { theme: "Action", text: "Where can today's reflection become one concrete act of care?" },
  { theme: "Identity", text: "Who am I becoming when no one is asking me to perform?" },
  { theme: "Forgiveness", text: "What am I still carrying that honesty would help me set down?" },
  { theme: "Power", text: "How am I using the influence I already have?" },
  { theme: "Suffering", text: "What is this difficulty asking me to notice, without pretending it is simple?" },
  { theme: "Vocation", text: "What greater good is actually possible in the situation I am in?" },
  { theme: "The return", text: "How will I go back to the world differently because I paused?" }
];

function dayIndex() {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const origin = Date.UTC(2026, 8, 27);
  const diff = Math.floor((today - origin) / 86400000);
  return ((diff % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length;
}

let questionIndex = dayIndex();
let questionMoved = false;

function renderQuestion() {
  const question = QUESTIONS[questionIndex];
  document.querySelectorAll("[data-daily-question]").forEach((el) => {
    el.textContent = question.text;
  });
  document.querySelectorAll("[data-question-theme]").forEach((el) => {
    el.textContent = question.theme;
  });
  document.querySelectorAll("[data-question-kicker]").forEach((el) => {
    el.textContent = questionMoved ? "Another question for the walk" : "A question for today";
  });
  const dateLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  document.querySelectorAll("[data-question-date]").forEach((el) => {
    el.textContent = dateLabel;
    el.hidden = questionMoved;
  });
}

function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", close);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

function setupQuestions() {
  if (!document.querySelector("[data-daily-question]")) return;
  renderQuestion();
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-question-another]")) {
      questionMoved = true;
      questionIndex = (questionIndex + 1) % QUESTIONS.length;
      renderQuestion();
    }
    if (event.target.closest("[data-question-today]")) {
      questionMoved = false;
      questionIndex = dayIndex();
      renderQuestion();
    }
  });
}

function setupForm() {
  const form = document.querySelector("[data-join-form]");
  if (!form) return;
  const error = form.querySelector("[data-form-error]");
  const success = document.querySelector("[data-form-success]");

  const piece = new URLSearchParams(location.search).get("piece");
  if (piece) {
    const note = form.querySelector("[name=note]");
    const part = form.querySelector("[name=part]");
    if (note && !note.value) note.value = `I would like to ask about the ${piece}.`;
    if (part) part.value = "Ask about merchandise";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const from = String(data.get("from") || "").trim();
    const part = String(data.get("part") || "").trim();
    const note = String(data.get("note") || "").trim();

    if (!name || !email || !part) {
      error.textContent = "Please add your name, email, and how you hope to take part.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.textContent = "Please enter an email address that looks complete.";
      return;
    }
    error.textContent = "";

    const message = [
      `Name: ${name}`,
      `Email: ${email}`,
      from ? `Walking from: ${from}` : "",
      `Hope: ${part}`,
      note ? `Note: ${note}` : "",
      "",
      "Stop. Reflect. Question. Discern. Walk."
    ].filter(Boolean).join("\n");

    form.hidden = true;
    success.hidden = false;
    success.querySelector("[data-success-name]").textContent = name;
    success.querySelector("[data-composed-note]").textContent = message;

    const copyButton = success.querySelector("[data-copy-note]");
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(message);
        copyButton.textContent = "Copied";
      } catch (err) {
        copyButton.textContent = "Select the note and copy it";
      }
    }, { once: false });

    if (FAMILY_EMAIL) {
      const mailto = `mailto:${FAMILY_EMAIL}?subject=${encodeURIComponent("Walking with the family")}&body=${encodeURIComponent(message)}`;
      const mailLink = success.querySelector("[data-mail-link]");
      mailLink.href = mailto;
      mailLink.hidden = false;
    }
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

setupNav();
setupQuestions();
setupForm();
