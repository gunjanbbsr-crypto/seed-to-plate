// Placeholder illustrations, drawn as simple shapes in the mockup's style.
// Replace any of these with a real illustration file later:
// put it in /public/art/ and change the journey's "art" to "/art/name.svg".

const INK = "#1F2A1F", LEAF = "#3E9A5A", GOLD = "#F2C14E", GOLD_D = "#C9922A",
  WATER = "#CFE6F2", WATER_D = "#7FB3D5", BROWN = "#B9832A", TAN = "#E9B44C",
  SOIL = "#C9A27A", WHITE = "#FFFFFF", GREY = "#D9DDD6", BG = "#EAF4E6";

const sun = `<circle cx="270" cy="62" r="28" fill="${GOLD}"/>`;
const ground = (c = SOIL) => `<path d="M0 200 C 90 186, 240 192, 334 182 V300 H0Z" fill="${c}"/>`;
const sprout = (x, y, s = 1, c = LEAF) =>
  `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M0 0v-26M0-6l-10-18M0-6l10-18"/></g>`;
const stalk = (x, y, h, c, grain) => {
  let g = `<path d="M${x} ${y} q 4 ${-h / 2} -6 ${-h}" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 4; i++) {
    g += `<ellipse cx="${x - 5 + (i % 2) * 8}" cy="${y - h + 6 + i * 9}" rx="4" ry="8" fill="${grain}" transform="rotate(${i % 2 ? 25 : -25} ${x - 5 + (i % 2) * 8} ${y - h + 6 + i * 9})"/>`;
  }
  return g;
};
const plate = `<ellipse cx="167" cy="170" rx="140" ry="88" fill="${WHITE}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="167" cy="170" rx="114" ry="68" fill="none" stroke="${GREY}" stroke-width="2"/>`;
const bowl = (fill) => `<path d="M62 150 h210 a105 90 0 0 1 -210 0z" fill="${WHITE}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="167" cy="150" rx="105" ry="22" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`;

const ART = {
  "rice-plant": `<circle cx="167" cy="150" r="125" fill="${BG}"/>` +
    [120, 145, 170, 195, 220].map((x, i) => stalk(x, 250, 150 + (i % 2) * 20, LEAF, GOLD)).join("") +
    `<path d="M60 252h214" stroke="${WATER_D}" stroke-width="6" stroke-linecap="round"/>`,
  "wheat-plant": `<circle cx="167" cy="150" r="125" fill="#FBF1D8"/>` +
    [120, 145, 170, 195, 220].map((x, i) => stalk(x, 250, 150 + (i % 2) * 20, GOLD_D, GOLD)).join("") +
    `<path d="M60 252h214" stroke="${SOIL}" stroke-width="6" stroke-linecap="round"/>`,
  "milk-glass": `<circle cx="167" cy="150" r="125" fill="#E6F0FA"/><path d="M122 70h90l-12 170h-66z" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><path d="M126 110h82l-9 126h-64z" fill="#F7FAFD"/><path d="M126 110c20 8 62 -8 82 0" stroke="${INK}" stroke-width="2" fill="none"/>`,
  "droplet": `<circle cx="167" cy="150" r="125" fill="#E6F0FA"/><path d="M167 50c40 60 66 96 66 130a66 66 0 0 1 -132 0c0 -34 26 -70 66 -130z" fill="${WATER_D}" stroke="${INK}" stroke-width="3"/><path d="M135 185a34 34 0 0 0 26 34" stroke="${WHITE}" stroke-width="6" fill="none" stroke-linecap="round"/>`,

  "seedlings": sun + ground() + `<rect x="60" y="170" width="214" height="60" rx="10" fill="#8A6A4A"/>` +
    [85, 115, 145, 175, 205, 235, 260].map((x) => sprout(x, 178, 0.8)).join(""),
  "paddy": sun + `<path d="M0 150 C 80 130, 220 140, 334 128 V300 H0Z" fill="${WATER}"/>` +
    [48, 108, 168, 228, 288].map((x) => sprout(x, 176)).join("") +
    [30, 100, 170, 240, 310].map((x) => sprout(x, 250, 1.3)).join(""),
  "harvest": sun + ground("#E8D29A") +
    [40, 80, 120].map((x) => stalk(x, 240, 110, BROWN, GOLD)).join("") +
    `<g stroke="${BROWN}" stroke-width="4" stroke-linecap="round">` +
    [180, 196, 212, 228, 244, 260, 276].map((x, i) => `<path d="M${x} 250 L${x + 40 - i * 8} 190"/>`).join("") + `</g>` +
    `<path d="M178 250 h106" stroke="${GOLD_D}" stroke-width="8" stroke-linecap="round"/>`,
  "mill": ground("#DCE7D8") + `<rect x="80" y="100" width="150" height="110" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><path d="M70 104 L155 50 L240 104z" fill="#E88A3A" stroke="${INK}" stroke-width="3"/><rect x="140" y="160" width="32" height="50" fill="${GREY}" stroke="${INK}" stroke-width="2.5"/>` +
    `<circle cx="262" cy="160" r="34" fill="none" stroke="${INK}" stroke-width="3"/><path d="M262 126v68M228 160h68M238 136l48 48M286 136l-48 48" stroke="${INK}" stroke-width="2.5"/>` +
    `<g fill="${GOLD}">${[60, 72, 84, 96, 66, 78, 90].map((x, i) => `<ellipse cx="${x}" cy="${238 + (i > 3 ? 10 : 0)}" rx="5" ry="3"/>`).join("")}</g>`,

  "sowing": sun + ground() + `<g stroke="#8A6A4A" stroke-width="3" fill="none">${[215, 240, 265].map((y) => `<path d="M10 ${y} q 160 -14 314 0"/>`).join("")}</g>` +
    `<g fill="${GOLD_D}">${[50, 90, 130, 170, 210, 250, 290].map((x, i) => `<ellipse cx="${x}" cy="${211 + (i % 3) * 25}" rx="5" ry="3"/>`).join("")}</g>`,
  "wheat-field": sun + ground("#E8D29A") +
    [30, 60, 90, 120, 150, 180, 210, 240, 270, 300].map((x, i) => stalk(x, 260, 110 + (i % 3) * 15, GOLD_D, GOLD)).join(""),

  "cow-field": sun + ground("#BFE0B4") +
    `<g stroke="${INK}" stroke-width="3" fill="${WHITE}"><rect x="90" y="120" width="140" height="70" rx="30"/><path d="M110 185v50M135 185v50M190 185v50M214 185v50" stroke-linecap="round"/><rect x="214" y="96" width="52" height="46" rx="18"/></g>` +
    `<ellipse cx="150" cy="150" rx="22" ry="16" fill="${INK}"/><ellipse cx="248" cy="130" rx="16" ry="10" fill="#F4B6B6" stroke="${INK}" stroke-width="2"/><circle cx="232" cy="112" r="3.5" fill="${INK}"/><path d="M220 98l-10-14M258 98l10-14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  "pail": ground("#DCE7D8") + `<path d="M110 120h114l-14 110h-86z" fill="#C6CDD3" stroke="${INK}" stroke-width="3"/><ellipse cx="167" cy="120" rx="57" ry="14" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><path d="M110 120c0 -70 114 -70 114 0" fill="none" stroke="${INK}" stroke-width="3"/><path d="M167 50v38" stroke="${WHITE}" stroke-width="6" stroke-linecap="round"/><path d="M167 50v38" stroke="${INK}" stroke-width="1" stroke-dasharray="3 6"/>`,
  "truck": `<rect x="0" y="230" width="334" height="70" fill="#9AA39A"/><path d="M0 262h334" stroke="${WHITE}" stroke-width="4" stroke-dasharray="20 16"/>` +
    `<rect x="40" y="130" width="170" height="90" rx="40" fill="#E6F0FA" stroke="${INK}" stroke-width="3"/><rect x="210" y="150" width="80" height="70" rx="10" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><rect x="232" y="162" width="40" height="26" rx="4" fill="${WATER}" stroke="${INK}" stroke-width="2"/>` +
    `<circle cx="90" cy="228" r="20" fill="${INK}"/><circle cx="250" cy="228" r="20" fill="${INK}"/><path d="M90 160 l8 14 h-16z M100 160 l8 14 h-16z" fill="${WATER_D}"/>`,
  "dairy": ground("#DCE7D8") + `<rect x="40" y="110" width="250" height="100" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><rect x="70" y="60" width="40" height="50" fill="${GREY}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M80 48c10 -14 26 -14 30 -30" stroke="${GREY}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    `<rect x="150" y="80" width="46" height="130" rx="20" fill="#C6CDD3" stroke="${INK}" stroke-width="3"/><rect x="214" y="80" width="46" height="130" rx="20" fill="#C6CDD3" stroke="${INK}" stroke-width="3"/><path d="M60 160h70M196 140h18" stroke="${WATER_D}" stroke-width="6"/>`,

  "rain": `<g fill="#C6CDD3" stroke="${INK}" stroke-width="2.5"><path d="M70 110a30 30 0 0 1 40 -40a40 40 0 0 1 75 10a30 30 0 0 1 10 60h-110a26 26 0 0 1 -15 -30z"/></g>` +
    `<g stroke="${WATER_D}" stroke-width="4" stroke-linecap="round">${[90, 120, 150, 180].map((x) => `<path d="M${x} 160l-8 22M${x + 10} 195l-8 22"/>`).join("")}</g>` + ground("#BFE0B4"),
  "river": sun + ground("#BFE0B4") + `<path d="M60 300 C 120 250, 60 220, 150 200 S 260 170, 334 175 V 205 C 270 200, 210 220, 190 235 S 170 280, 180 300z" fill="${WATER_D}"/>`,
  "pipes": `<rect x="0" y="0" width="334" height="120" fill="#E6F0FA"/><rect x="0" y="120" width="334" height="180" fill="${SOIL}"/>` +
    `<path d="M0 200 h220 v-70" stroke="${INK}" stroke-width="22" fill="none"/><path d="M0 200 h220 v-70" stroke="#C6CDD3" stroke-width="16" fill="none"/>` +
    `<rect x="200" y="50" width="100" height="70" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><path d="M190 54 L250 20 L310 54z" fill="#E88A3A" stroke="${INK}" stroke-width="3"/>`,
  "tap": `<rect x="0" y="0" width="334" height="300" fill="#E6F0FA"/><path d="M60 80h130a30 30 0 0 1 30 30v20h-30v-10h-130z" fill="#C6CDD3" stroke="${INK}" stroke-width="3"/><rect x="110" y="56" width="30" height="24" fill="#C6CDD3" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M205 140v70" stroke="${WATER_D}" stroke-width="12" stroke-linecap="round"/><path d="M160 220h90l-10 60h-70z" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><rect x="166" y="236" width="78" height="40" fill="${WATER}"/>`,

  "dosa": plate + `<path d="M50 190 L 246 112 C 268 106, 278 132, 260 142 L 68 210 C 50 216, 40 198, 50 190 Z" fill="${TAN}" stroke="${BROWN}" stroke-width="2.5"/>` +
    `<path d="M90 180l20 10M130 164l22 10M170 148l22 10M210 132l20 10" stroke="${BROWN}" stroke-width="2" stroke-linecap="round"/>` +
    `<circle cx="100" cy="110" r="24" fill="#EAF4E6" stroke="${INK}" stroke-width="2"/><circle cx="240" cy="220" r="24" fill="#E88A3A" stroke="${INK}" stroke-width="2"/>`,
  "idli": plate + [[120, 160], [190, 150], [160, 205]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="44" ry="26" fill="${WHITE}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="${x}" cy="${y - 4}" rx="30" ry="14" fill="#F7F5EC"/>`).join("") +
    `<circle cx="250" cy="200" r="22" fill="#EAF4E6" stroke="${INK}" stroke-width="2"/>`,
  "poha": bowl("#F5D769") + `<g fill="#F2E3A6" stroke="${GOLD_D}" stroke-width="1">${[90, 120, 150, 180, 210, 240, 110, 165, 225].map((x, i) => `<ellipse cx="${x}" cy="${142 + (i % 3) * 7}" rx="9" ry="4"/>`).join("")}</g>` +
    `<g fill="${LEAF}">${[130, 200, 235].map((x) => `<circle cx="${x}" cy="146" r="4"/>`).join("")}</g>`,
  "rice-bowl": bowl(WHITE) + `<g fill="#F7F5EC" stroke="${GREY}" stroke-width="1">${[80, 100, 120, 140, 160, 180, 200, 220, 240, 110, 150, 190, 230].map((x, i) => `<ellipse cx="${x + 10}" cy="${140 + (i % 3) * 6}" rx="6" ry="3"/>`).join("")}</g>`,
  "roti": plate + `<circle cx="167" cy="168" r="80" fill="#F0D59A" stroke="${BROWN}" stroke-width="2.5"/>` +
    `<g fill="${BROWN}" opacity="0.6">${[[140, 140], [190, 150], [160, 190], [205, 195], [125, 185], [175, 125]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g>`,
  "pasta": bowl("#F5D769") + `<g stroke="${GOLD_D}" stroke-width="3" fill="none" stroke-linecap="round">${[90, 130, 170, 210].map((x) => `<path d="M${x} 142 q 10 -12 20 0 t 20 0"/>`).join("")}</g><circle cx="150" cy="146" r="10" fill="#D9472B"/>`,
  "bread": `<rect x="0" y="230" width="334" height="70" fill="#EFE6D6"/><path d="M80 230v-80a50 50 0 0 1 50 -50h74a50 50 0 0 1 50 50v80z" fill="${TAN}" stroke="${BROWN}" stroke-width="3"/><path d="M130 130l20 20M170 120l20 20M210 130l20 20" stroke="${BROWN}" stroke-width="3" stroke-linecap="round"/>`,
  "curd": bowl(WHITE) + `<path d="M100 150c20 -10 40 6 60 -2s40 -6 70 4" stroke="${GREY}" stroke-width="2" fill="none"/>`,
  "paneer": plate + [[120, 150], [170, 140], [215, 160], [140, 195], [195, 200]].map(([x, y]) => `<rect x="${x - 20}" y="${y - 18}" width="40" height="36" rx="4" fill="#FBF7EA" stroke="${INK}" stroke-width="2"/>`).join(""),
  "chai": `<rect x="0" y="230" width="334" height="70" fill="#EFE6D6"/><path d="M110 110h110l-12 120h-86z" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><path d="M114 130h102l-8 96h-86z" fill="#C8955C"/>` +
    `<path d="M140 90c-8 -14 8 -20 0 -36M170 90c-8 -14 8 -20 0 -36M200 90c-8 -14 8 -20 0 -36" stroke="${GREY}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
};

export function artSVG(key, label = "") {
  // A real illustration file: set the journey's "art" to "/art/name.svg" (or .png/.webp).
  if (String(key).startsWith("/")) {
    const alt = String(label).replace(/[&<>"]/g, "");
    return `<img src="${encodeURI(key)}" alt="${alt}" style="width:100%;height:auto;display:block">`;
  }
  const body = ART[key] || ART["droplet"];
  const safe = String(label).replace(/[&<>"]/g, "");
  return `<svg viewBox="0 0 334 300" role="img" aria-label="${safe}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}
