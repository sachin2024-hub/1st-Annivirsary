/* =========================================================
   EDIT YOUR TEXT HERE  (only change what's inside the quotes)
   ========================================================= */
const TEXT = {
  eyebrow: "Our first year together",
  title: "Happy 1st Anniversary, My Love",
  hint: "Tap each flower to open a memory",

  footer: "Made with love"
};

// Message under each photo (photos/1.png ... photos/12.png). Write as much as you want.
const NOTES = [
  "Write your message for photo 1 here.",
  "Write your message for photo 2 here.",
  "Write your message for photo 3 here.",
  "Write your message for photo 4 here.",
  "Write your message for photo 5 here.",
  "Write your message for photo 6 here.",
  "Write your message for photo 7 here.",
  "Write your message for photo 8 here.",
  "Write your message for photo 9 here.",
  "Write your message for photo 10 here.",
  "Write your message for photo 11 here.",
  "Write your message for photo 12 here."
];

/* =========================================================
   Code below — no need to edit
   ========================================================= */
const $ = (id) => document.getElementById(id);

// ---- text
$("eyebrow").textContent = TEXT.eyebrow;
$("title").textContent = TEXT.title;
$("hint").textContent = TEXT.hint;
$("footer").textContent = "♥ " + TEXT.footer + " ♥";

// ---- bouquet: rows of flowers (3 + 4 + 3 + 2 = 12), x/y in % of the hero image
const ROWS = [
  { y: 52, xs: [38, 50, 62] },
  { y: 59, xs: [32, 44, 56, 68] },
  { y: 66.5, xs: [37, 50, 63] },
  { y: 73.5, xs: [43, 57] }
];
const PALETTE = [
  ["#ff8fb3", "#ff5c8d"], ["#ffd6e4", "#ffa6c4"], ["#ffc247", "#ff9f1c"],
  ["#d9c4f0", "#b79ae0"], ["#ffb3c9", "#ff7aa2"], ["#ffffff", "#ffc2d6"],
  ["#ff7aa2", "#f0457a"], ["#ffe08a", "#ffc247"], ["#cbb6ea", "#a98bd8"],
  ["#ffc2d6", "#ff8fb3"], ["#ffd1e1", "#ff9fbd"], ["#ff5c8d", "#d92e68"]
];

function flowerSVG(n, [a, b]) {
  let petals = "";
  for (let i = 0; i < 8; i++) {
    petals += `<ellipse cx="50" cy="22" rx="14" ry="21" fill="${i % 2 ? a : b}" stroke="#fff" stroke-width="2.5" transform="rotate(${i * 45} 50 50)"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${petals}
    <circle cx="50" cy="50" r="19" fill="#fff8e1" stroke="#fff" stroke-width="2"/>
    <text x="50" y="57" text-anchor="middle" font-family="Quicksand, sans-serif" font-weight="700" font-size="${n > 9 ? 20 : 23}" fill="#e0457b">${n}</text></svg>`;
}

const bouquet = $("bouquet");
// wrapping paper behind the flowers
const wrap = document.createElement("div");
wrap.className = "wrap";
bouquet.appendChild(wrap);
const ribbon = document.createElement("div");
ribbon.className = "ribbon";
ribbon.innerHTML = "<span></span><span></span>";
bouquet.appendChild(ribbon);

let n = 0;
ROWS.forEach((row) => {
  row.xs.forEach((x) => {
    const idx = n++;
    const btn = document.createElement("button");
    btn.className = "flower";
    btn.style.left = x + "%";
    btn.style.top = row.y + "%";
    btn.style.setProperty("--d", (idx * 0.23).toFixed(2) + "s");
    btn.setAttribute("aria-label", "Open photo " + (idx + 1));
    btn.innerHTML = flowerSVG(idx + 1, PALETTE[idx]);
    btn.addEventListener("click", () => open(idx));
    bouquet.appendChild(btn);
  });
});

// ---- photo viewer
const modal = $("modal"), photo = $("photo");
let cur = 0, touchX = null;

function show(i) {
  cur = (i + 12) % 12;
  photo.src = "photos/" + (cur + 1) + ".png";
  photo.alt = "Photo " + (cur + 1);
  const saved = localStorage.getItem("anniv-note-" + cur);
  $("note").textContent = saved !== null ? saved : (NOTES[cur] || "");
  $("note").scrollTop = 0;
  $("badge").textContent = (cur + 1) + " / 12";
  modal.classList.toggle("last", cur === 11);
}
function open(i) {
  show(i);
  modal.hidden = false;
  document.body.classList.add("lock");
  requestAnimationFrame(() => modal.classList.add("on"));
}
function close() {
  modal.classList.remove("on");
  document.body.classList.remove("lock");
  setTimeout(() => { modal.hidden = true; }, 250);
}
modal.addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) close(); });
$("note").addEventListener("input", () => {
  localStorage.setItem("anniv-note-" + cur, $("note").textContent);
});
$("back").addEventListener("click", close);
// Copy every note (saved edits + defaults) as code, to paste into NOTES above so it's permanent.
$("export").addEventListener("click", async () => {
  const lines = NOTES.map((d, i) => {
    const s = localStorage.getItem("anniv-note-" + i);
    return "  " + JSON.stringify(s !== null ? s : d);
  });
  const code = "const NOTES = [\n" + lines.join(",\n") + "\n];";
  try {
    await navigator.clipboard.writeText(code);
    $("export").textContent = "✅ Na-copy na! I-paste sa Claude";
  } catch (_) {
    window.prompt("Copy (Ctrl+C) ug i-paste sa Claude:", code);
  }
});
$("prev").addEventListener("click", () => show(cur - 1));
$("next").addEventListener("click", () => show(cur + 1));
document.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.target === $("note")) { if (e.key === "Escape") e.target.blur(); return; }
  if (e.key === "Escape") close();
  if (e.key === "ArrowLeft") show(cur - 1);
  if (e.key === "ArrowRight") show(cur + 1);
});
modal.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
modal.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  touchX = null;
});

// ---- falling petals
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const box = $("petals");
  const colors = ["#ffc9da", "#ffd9e6", "#fff", "#ffb3cb"];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("i");
    const s = 10 + Math.random() * 14;
    p.style.cssText =
      `left:${Math.random() * 100}%;width:${s}px;height:${s * 1.2}px;` +
      `background:${colors[i % colors.length]};` +
      `animation-duration:${9 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s;` +
      `--sway:${(Math.random() * 120 - 60).toFixed(0)}px`;
    box.appendChild(p);
  }
}
