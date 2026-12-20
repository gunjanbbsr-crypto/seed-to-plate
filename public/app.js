import { artSVG } from "./art.js";

const $ = (id) => document.getElementById(id);

const state = {
  slot: "dinner",
  dish: "",
  journey: null,   // the loaded journey JSON
  ending: null,    // the chosen ending object
  logId: null,
  fallback: false,
  stop: 0,         // 0..steps.length (the last stop is the ending)
};

/* ---------- small helpers ---------- */

function sessionId() {
  try {
    let id = localStorage.getItem("stp_session");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("stp_session", id);
    }
    return id;
  } catch {
    return null;
  }
}

function show(name) {
  for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== `screen-${name}`;
  window.scrollTo(0, 0);
  const h1 = document.querySelector(`#screen-${name} h1`);
  if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
}

function slotForNow(d = new Date()) {
  const h = d.getHours();
  if (h >= 4 && h < 11) return "breakfast";
  if (h >= 11 && h < 16) return "lunch";
  return "dinner";
}

function setSlot(slot) {
  state.slot = slot;
  for (const c of document.querySelectorAll(".chip")) {
    c.setAttribute("aria-pressed", String(c.dataset.slot === slot));
  }
  $("question").textContent = `What did you have for ${slot} today?`;
}

function setBusy(busy) {
  $("go").disabled = busy;
  $("go-label").textContent = busy ? "Finding out…" : "Where did it come from?";
}

/* ---------- talking to the server ---------- */

async function classify(text) {
  try {
    const res = await fetch("/api/classify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text,
        meal_slot: state.slot,
        session_id: sessionId(),
        lang: navigator.language,
      }),
    });
    if ([404, 405, 501].includes(res.status)) return demoGuess(text); // no backend (static preview)
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Something went wrong");
    return await res.json();
  } catch (err) {
    if (err instanceof TypeError) return demoGuess(text); // offline / no server
    throw err;
  }
}

// Used only when the site runs without its backend, so the screens can be previewed.
function demoGuess(text) {
  console.info("Seed to Plate: no backend found, using demo matching.");
  const t = text.toLowerCase();
  const rules = [
    [/dosa/, "rice", "dosa"], [/idli/, "rice", "idli"], [/poha/, "rice", "poha"],
    [/rice|biryani|pulao|khichdi|chawal|sushi|risotto|paella/, "rice", "rice"],
    [/roti|chapati|paratha|parata|puri|naan/, "wheat", "roti"],
    [/pasta|spaghetti|macaroni|noodle|ramen|lasagna/, "wheat", "pasta"],
    [/bread|toast|sandwich|pizza|bagel|croissant|burger/, "wheat", "bread"],
    [/curd|dahi|yogurt|lassi/, "milk", "curd"], [/paneer/, "milk", "paneer"],
    [/chai|tea/, "milk", "chai"], [/milk/, "milk", "milk"],
  ];
  const hit = rules.find(([re]) => re.test(t));
  return hit
    ? { log_id: null, dish: text, journey: hit[1], ending: hit[2], fallback: false }
    : { log_id: null, dish: text, journey: "water", ending: "default", fallback: true };
}

function markComplete() {
  if (!state.logId) return;
  const body = JSON.stringify({ log_id: state.logId });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/complete", new Blob([body], { type: "application/json" }));
  } else {
    fetch("/api/complete", { method: "POST", headers: { "content-type": "application/json" }, body }).catch(() => {});
  }
}

async function loadJourney(id) {
  const res = await fetch(`/journeys/${encodeURIComponent(id)}.json`);
  if (!res.ok) throw new Error(`Journey ${id} not found`);
  return res.json();
}

/* ---------- screens ---------- */

function renderReveal() {
  const j = state.journey;
  const name = j.name;
  if (state.fallback) {
    $("reveal-lead").textContent = `Hmm, we don't know “${state.dish}” yet. We've noted it down!`;
    $("reveal-intro").textContent = j.fallback_intro;
  } else {
    $("reveal-lead").textContent = `Your ${state.dish} started as…`;
    $("reveal-intro").textContent = state.ending.intro || j.tagline;
  }
  $("reveal-name").textContent = name;
  $("reveal-name").style.color = j.color;
  $("reveal-art").innerHTML = artSVG(j.reveal_art, name);
  $("reveal-count").textContent = `${j.steps.length + 1} stops from start to finish`;
  show("reveal");
}

function renderStop() {
  const j = state.journey;
  const total = j.steps.length + 1;
  const isLast = state.stop === total - 1;
  const s = isLast
    ? { label: "Your plate", title: state.ending.title, text: state.ending.text, art: state.ending.art }
    : j.steps[state.stop];

  $("dots").innerHTML = Array.from({ length: total }, (_, i) =>
    `<span class="${i < state.stop ? "done" : i === state.stop ? "now" : ""}"></span>`).join("");
  $("dots").setAttribute("aria-label", `Stop ${state.stop + 1} of ${total}`);
  $("step-count").textContent = `${state.stop + 1}/${total}`;

  $("step-art").innerHTML = artSVG(s.art, s.title);
  $("step-label").textContent = `Stop ${state.stop + 1} · ${s.label}`;
  $("step-title").textContent = s.title;
  $("step-body").textContent = s.text;

  $("fact").hidden = !isLast;
  $("fact-text").textContent = isLast ? state.ending.fun_fact : "";
  $("step-actions").hidden = isLast;
  $("end-actions").hidden = !isLast;
  $("share-note").hidden = true;

  if (isLast) markComplete();
  show("step");
}

/* ---------- events ---------- */

for (const c of document.querySelectorAll(".chip")) {
  c.addEventListener("click", () => setSlot(c.dataset.slot));
}

$("ask-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("dish").value.trim();
  $("ask-error").hidden = true;
  if (!text) return;

  setBusy(true);
  try {
    const r = await classify(text);
    let journey;
    try {
      journey = await loadJourney(r.journey);
    } catch {
      journey = await loadJourney("water");
      r.fallback = true;
      r.ending = "default";
    }
    state.dish = text;
    state.journey = journey;
    state.fallback = !!r.fallback;
    state.ending = journey.endings[r.ending] || journey.endings.default;
    state.logId = r.log_id;
    state.stop = 0;
    renderReveal();
  } catch (err) {
    $("ask-error").textContent = "Oops, that didn't work. Please try again in a moment.";
    $("ask-error").hidden = false;
    console.error(err);
  } finally {
    setBusy(false);
  }
});

$("start").addEventListener("click", () => { state.stop = 0; renderStop(); });

document.querySelector("[data-back='ask']").addEventListener("click", () => show("ask"));

function goBack() {
  if (state.stop === 0) renderReveal();
  else { state.stop -= 1; renderStop(); }
}
$("step-back").addEventListener("click", goBack);
$("step-back-top").addEventListener("click", goBack);

$("step-next").addEventListener("click", () => {
  state.stop = Math.min(state.stop + 1, state.journey.steps.length);
  renderStop();
});

$("again").addEventListener("click", () => {
  $("dish").value = "";
  setSlot(slotForNow());
  show("ask");
  $("dish").focus();
});

$("share").addEventListener("click", async () => {
  const text = `My ${state.dish} started as ${state.journey.name.toLowerCase()}! Find out where your meal came from:`;
  const url = location.origin;
  try {
    if (navigator.share) {
      await navigator.share({ title: "Seed to Plate", text, url });
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    $("share-note").textContent = "Link copied!";
  } catch {
    $("share-note").textContent = url;
  }
  $("share-note").hidden = false;
});

/* ---------- start ---------- */
setSlot(slotForNow());
