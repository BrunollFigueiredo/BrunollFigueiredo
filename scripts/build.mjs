// Gera as imagens animadas do perfil. Sem dependencias.
//   node scripts/build.mjs           -> tudo (banner, cards e grafico)
//   node scripts/build.mjs grafico   -> so o grafico de contribuicoes
// O grafico precisa de GITHUB_TOKEN, ou de CONTRIB_FILE com a resposta salva da API.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const USER = "BrunollFigueiredo";
const OUT = new URL("../assets/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: {
    scene: "#1d1420", ground: "#3a2436", card: "#151b23", border: "#3a2f3d",
    text: "#f0f6fc", muted: "#a5adb8", pink: "#f08aa6", deep: "#a8486a",
    light: "#ffe3ea", gold: "#f2c14e", empty: "#30212f",
    levels: ["#30212f", "#7a3650", "#b04d70", "#e0708f", "#ffb0c4"],
  },
  light: {
    scene: "#fbe9ee", ground: "#e9bfcb", card: "#ffffff", border: "#ecccd5",
    text: "#1f2328", muted: "#59636e", pink: "#d1567a", deep: "#8f2f4e",
    light: "#5c1d33", gold: "#c98a00", empty: "#f1d5dc",
    levels: ["#f1d5dc", "#eba3b6", "#dc7391", "#b9446a", "#7f2445"],
  },
};

const FONT = {
  A: "01110 10001 10001 11111 10001 10001 10001", B: "11110 10001 10001 11110 10001 10001 11110",
  C: "01111 10000 10000 10000 10000 10000 01111", K: "10001 10010 10100 11000 10100 10010 10001",
  ".": "00000 00000 00000 00000 00000 01100 01100", D: "11110 10001 10001 10001 10001 10001 11110", E: "11111 10000 10000 11110 10000 10000 11111",
  F: "11111 10000 10000 11110 10000 10000 10000", G: "01111 10000 10000 10111 10001 10001 01111",
  I: "11111 00100 00100 00100 00100 00100 11111", M: "10001 11011 10101 10101 10001 10001 10001",
  N: "10001 11001 10101 10011 10001 10001 10001", O: "01110 10001 10001 10001 10001 10001 01110",
  R: "11110 10001 10001 11110 10100 10010 10001", T: "11111 00100 00100 00100 00100 00100 00100",
  U: "10001 10001 10001 10001 10001 10001 01110", V: "10001 10001 10001 10001 10001 01010 00100",
  "-": "00000 00000 00000 11111 00000 00000 00000", " ": "00000 00000 00000 00000 00000 00000 00000",
};

const n = (v) => +v.toFixed(2);

// Desenha uma grade de caracteres; pal liga cada caractere a uma cor.
function sprite(rows, px, pal, x = 0, y = 0) {
  const paths = {};
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; ) {
      const ch = row[c];
      let end = c + 1;
      while (end < row.length && row[end] === ch) end++;
      if (pal[ch]) (paths[ch] ??= []).push(`M${n(x + c * px)} ${n(y + r * px)}h${n((end - c) * px)}v${px}h${n(-(end - c) * px)}z`);
      c = end;
    }
  });
  return Object.entries(paths).map(([ch, d]) => `<path fill="${pal[ch]}" d="${d.join("")}"/>`).join("");
}

const word = (text, px, color, x, y, wrap = (s) => s) =>
  [...text].map((ch, i) => (ch === " " ? "" : wrap(sprite(FONT[ch].split(" "), px, { 1: color }, x + i * 6 * px, y), i))).join("");

// O personagem e o desenho do avatar (identicon) do Bruno.
const HERO = ["#...#", "##.##", "#.#.#", "#...#", "#####"];
const hero = (px, t) => `<rect width="${5 * px}" height="${5 * px}" fill="${t.light}"/>` + sprite(HERO, px, { "#": t.pink });

const svg = (w, h, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}"><title>${title}</title>` +
  `<style>@media (prefers-reduced-motion:no-preference){${css}}</style>${body}</svg>\n`;

const save = (name, theme, content) => writeFileSync(new URL(`${name}-${theme}.svg`, OUT), content);

// ---------- Banner ----------
function banner(t) {
  const W = 846, H = 250, floor = 222, size = 30, loop = 9;
  const from = -40, to = W + 20;
  const blocks = [300, 520, 740];
  const pct = (x) => n(((x - from) / (to - from)) * 100);
  let jump = "0%{transform:translateY(0)}", coins = "", css = "";
  blocks.forEach((b, i) => {
    const center = b + 12 - size / 2;
    jump += `${pct(center - 62)}%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.4,1)}` +
      `${pct(center)}%{transform:translateY(-44px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}${pct(center + 62)}%{transform:translateY(0)}`;
    css += `@keyframes c${i}{0%,${pct(center - 8)}%{opacity:1;transform:translateY(0)}${pct(center + 26)}%,97%{opacity:0;transform:translateY(-22px)}100%{opacity:1;transform:translateY(0)}}.c${i}{animation:c${i} ${loop}s linear infinite}`;
    coins += `<rect x="${b}" y="${floor - 18}" width="24" height="18" fill="${t.deep}"/><rect x="${b}" y="${floor - 18}" width="24" height="5" fill="${t.pink}"/>` +
      `<g class="c${i}">${sprite([".##.", "#oo#", "#oo#", ".##."], 4, { "#": t.gold, o: t.light }, b + 4, floor - 68)}</g>`;
  });
  css += `@keyframes run{from{transform:translateX(${from}px)}to{transform:translateX(${to}px)}}@keyframes jump{${jump}100%{transform:translateY(0)}}` +
    `@keyframes drop{from{opacity:0;transform:translateY(-26px)}to{opacity:1;transform:none}}` +
    `.run{animation:run ${loop}s linear infinite}.jump{animation:jump ${loop}s linear infinite}.l{animation:drop .45s cubic-bezier(.2,.9,.3,1) both}`;
  const bricks = Array.from({ length: 22 }, (_, i) => `<rect x="${i * 40 + 2}" y="${floor + 5}" width="36" height="9" fill="${t.scene}" opacity=".45"/>`).join("");
  return svg(W, H, "Bruno Figueiredo, back-end .NET e IA", css,
    `<clipPath id="r"><rect width="${W}" height="${H}" rx="10"/></clipPath><g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${t.scene}"/>` +
    word("BRUNO FIGUEIREDO", 8, t.pink, 43, 36, (s, i) => `<g class="l" style="animation-delay:${n(i * 0.05)}s">${s}</g>`) +
    word("BACK-END .NET E IA", 4, t.text, 43, 112) +
    `<rect y="${floor}" width="${W}" height="${H - floor}" fill="${t.ground}"/>${bricks}${coins}` +
    `<g class="run" transform="translate(60 0)"><g class="jump"><g transform="translate(0 ${floor - size})">${hero(6, t)}</g></g></g></g>`);
}

// ---------- Cards ----------
const CARDS = {
  marajo: {
    title: "Marajó: Vozes Silenciadas", desc: ["Stealth e puzzle na Ilha de Marajó.", "Projeto em equipe."], tech: "Unity, C#",
    css: "@keyframes a{50%{transform:translateY(5px) rotate(2deg)}}.a{animation:a 3s ease-in-out infinite;transform-origin:135px 80px}@keyframes w{to{transform:translateX(-40px)}}.w{animation:w 2.4s linear infinite}",
    art: (t) => `<g class="a">${sprite([
      "......#.......", "......#oo.....", "......#oooo...", "......#ooooo..", "......#oooooo.", "......#.......",
      "##############", ".############.", "..##########..",
    ], 7, { "#": t.pink, o: t.light }, 86, 22)}</g>` +
      `<g class="w">${sprite(["##..".repeat(20), "####".repeat(20), "####".repeat(20), "####".repeat(20)], 10, { "#": t.deep }, 0, 78)}</g>`,
  },
  polimerose: {
    title: "Polimerose", desc: ["Boss rush 3D em quatro fases, feito", "em equipe e publicado no itch.io."], tech: "Unreal Engine 5, Blueprints, C++",
    // Tero, o tatu cientista, ataca a ave mutante com a lanca. Quatro golpes por ciclo de vida do chefe.
    css: "@keyframes a{0%,30%{transform:translateX(0)}38%{transform:translateX(-6px)}48%,56%{transform:translateX(30px)}78%,100%{transform:translateX(0)}}.a{animation:a 1.5s ease-in-out infinite}" +
      "@keyframes f{0%,47%{transform:translateX(0)}54%{transform:translateX(12px) rotate(4deg)}80%,100%{transform:translateX(0)}}.f{animation:f 1.5s ease-out infinite;transform-origin:200px 98px}" +
      "@keyframes h{0%,47%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}62%,100%{opacity:0;transform:scale(1.5)}}.h{animation:h 1.5s linear infinite;transform-box:fill-box;transform-origin:center}" +
      "@keyframes v{0%,12%{transform:scaleX(1)}12.5%,37%{transform:scaleX(.75)}37.5%,62%{transform:scaleX(.5)}62.5%,87%{transform:scaleX(.25)}87.5%,97%{transform:scaleX(0)}100%{transform:scaleX(1)}}.v{animation:v 6s linear infinite;transform-origin:20px 0}",
    art: (t) => `<rect y="98" width="270" height="12" fill="${t.ground}"/><rect x="18" y="12" width="104" height="10" fill="${t.ground}"/><rect class="v" x="20" y="14" width="100" height="6" fill="${t.gold}"/>` +
      `<g class="f">${sprite([
        "...###............", "..#o###...........", "yy#####...........", "y...###...........", "....###.....gg....", "....###...gg##g...",
        "....####.g####gg..", "....##########ggg.", "....###########ggg", "....g###########gg", ".....g#########g..", "......########....",
        "........#..#......", "........#..#......", "........#..#......", ".......##.##......",
      ], 5, { "#": t.deep, g: t.pink, y: t.gold, o: t.light }, 150, 18)}</g>` +
      `<g class="a">${sprite([
        "....#.#.....", "...#####....", "..ss##o###..", ".sss#######.", "sssllll.....", "sssllll.....", "sslllll.....", ".ssllll.....", "#.sllll.....", "####.##.....", "..##.##.....",
      ], 4, { "#": t.pink, s: t.deep, l: t.light, o: t.scene }, 58, 54)}<rect x="66" y="75" width="74" height="4" fill="${t.gold}"/>${sprite(["#..", "###", "#.."], 4, { "#": t.light }, 138, 71)}<rect x="86" y="73" width="8" height="8" fill="${t.pink}"/></g>` +
      `<g class="h" opacity="0">${sprite(["#.#.#", ".###.", "#####", ".###.", "#.#.#"], 4, { "#": t.gold }, 168, 63)}</g>`,
  },
  subida: {
    title: "A Subida", desc: ["Puzzle cooperativo online com quatro", "fases. Projeto em equipe."], tech: "Unity, C#, Photon Fusion",
    css: "@keyframes e{0%,12%{transform:translateY(0)}45%,62%{transform:translateY(-46px)}95%,100%{transform:translateY(0)}}.e{animation:e 6s ease-in-out infinite}",
    art: (t) => `<rect x="75" y="12" width="8" height="98" fill="${t.deep}"/><rect x="187" y="12" width="8" height="98" fill="${t.deep}"/>` +
      [26, 54, 82].map((y) => `<rect x="35" y="${y}" width="40" height="6" fill="${t.deep}"/><rect x="195" y="${y}" width="40" height="6" fill="${t.deep}"/>`).join("") +
      `<g class="e"><rect x="85" y="96" width="100" height="7" fill="${t.gold}"/><g transform="translate(99 71)">${hero(5, t)}</g>` +
      `<g transform="translate(146 71)"><rect width="25" height="25" fill="${t.pink}"/>${sprite(HERO, 5, { "#": t.light })}</g></g>`,
  },
  planner: {
    title: "Planner com IA", desc: ["Seis habilidades de IA que montam,", "acompanham e revisam um plano."], tech: "Claude, Notion AI, prompts",
    css: "@keyframes v{0%,8%{transform:scale(0)}14%,88%{transform:scale(1)}96%,100%{transform:scale(0)}}.v{animation:v 5s linear infinite both;transform-box:fill-box;transform-origin:center}",
    art: (t) => `<rect x="75" y="12" width="120" height="98" fill="${t.light}"/><rect x="111" y="6" width="48" height="12" fill="${t.deep}"/>` +
      [30, 56, 82].map((y, k) => `<rect x="87" y="${y}" width="18" height="18" fill="${t.scene}"/><rect x="115" y="${y + 6}" width="${[66, 48, 58][k]}" height="6" fill="${t.pink}"/>` +
        `<g class="v" style="animation-delay:${n(k * 0.7)}s">${sprite(["....#", "...##", "#.##.", "###..", ".#..."], 3, { "#": t.gold }, 88.5, y + 1.5)}</g>`).join(""),
  },
  english: {
    title: "EnglishAI", desc: ["Professor de inglês com IA que", "ajusta os exercícios ao seu nível."], tech: "React, TypeScript, Supabase",
    css: "@keyframes d{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-8px)}}.d{animation:d 1.4s ease-in-out infinite}",
    art: (t) => sprite([
      ".################.", "##################", "##################", "##################", "##################", "##################", ".################.", "...###............", "...##.............",
    ], 8, { "#": t.pink }, 63, 20) +
      [105, 129, 153].map((x, i) => `<rect class="d" style="animation-delay:${n(i * 0.18)}s" x="${x}" y="42" width="12" height="12" fill="${t.scene}"/>`).join(""),
  },
  bugtracker: {
    title: "GameBugTracker", desc: ["Registro e prioridade de bugs para", "equipes de desenvolvimento de jogos."], tech: "ASP.NET Core, MySQL, JWT",
    css: "@keyframes g{0%{transform:translateX(-150px)}100%{transform:translateX(190px)}}.g{animation:g 7s linear infinite}@keyframes s{50%{transform:translateY(-3px)}}.s{animation:s .35s steps(2,jump-none) infinite}",
    art: (t) => `<rect y="98" width="270" height="12" fill="${t.ground}"/><g class="g"><g class="s"><g transform="rotate(90 135 56)">${sprite([
      "..#......#..", "...#....#...", "....####....", "#..#o##o#..#", ".##########.", "..###oo###..", "####.oo.####".replace(".oo.", "#oo#"), "..#o#oo#o#..", ".####oo####.", "#..##oo##..#", "....####....",
    ], 7, { "#": t.pink, o: t.deep }, 93, 18)}</g></g></g>`,
  },
};

const FF = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
function card(c, t) {
  const W = 270, H = 220;
  const line = (y, size, weight, fill, s) => `<text x="16" y="${y}" font-family="${FF}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
  return svg(W, H, `${c.title}. ${c.desc.join(" ")} ${c.tech}`, c.css,
    `<clipPath id="r"><rect width="${W}" height="${H}" rx="10"/></clipPath><clipPath id="s"><rect width="${W}" height="110"/></clipPath>` +
    `<g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="${t.card}"/><g clip-path="url(#s)"><rect width="${W}" height="110" fill="${t.scene}"/>${c.art(t)}</g></g>` +
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="9.5" fill="none" stroke="${t.border}"/>` +
    line(136, 16, 600, t.text, c.title) + c.desc.map((d, i) => line(158 + i * 18, 13, 400, t.muted, d)).join("") + line(203, 12, 600, t.pink, c.tech));
}

// ---------- Grafico de contribuicoes ----------
async function contributions() {
  let json;
  if (process.env.CONTRIB_FILE) json = JSON.parse(readFileSync(process.env.CONTRIB_FILE, "utf8"));
  else {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-readme" },
      body: JSON.stringify({ query: `{user(login:"${USER}"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionLevel}}}}}}` }),
    });
    if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
    json = await res.json();
  }
  if (!json.data?.user) throw new Error("Resposta sem dados: " + JSON.stringify(json.errors ?? json));
  return json.data.user.contributionsCollection.contributionCalendar.weeks;
}

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
function game(weeks, t) {
  const W = 846, pitch = 15.2, cell = 12, left = 21.5, top = 22, shipY = 158, H = 200, px = 4;
  const X = (c) => n(left + c * pitch), Y = (r) => n(top + r * pitch);
  const targets = [];
  let base = "";
  weeks.forEach((w, c) => w.contributionDays.forEach((d) => {
    const r = new Date(d.date + "T00:00:00Z").getUTCDay();
    base += `M${X(c)} ${Y(r)}h${cell}v${cell}h-${cell}z`;
    const level = LEVEL[d.contributionLevel];
    if (level) targets.push({ c, r, level });
  }));
  targets.sort((a, b) => a.c - b.c || b.r - a.r);

  // Linha do tempo: anda ate a coluna, atira de baixo para cima, segue adiante.
  const start = 0, shipX = (c) => n(X(c) + cell / 2 - (5 * px) / 2);
  let time = 0.6, col = start;
  const stops = [[0, start], [time, start]];
  for (const s of targets) {
    if (s.c !== col) { time += 0.12 + Math.abs(s.c - col) * 0.045; col = s.c; stops.push([time, col]); }
    s.fire = time; s.hit = time + 0.2; time += 0.27;
    stops.push([time, col]);
  }
  const back = time + 1.2, total = back + 1.4;
  stops.push([back, col], [total, start]);
  const p = (s) => n((s / total) * 100);

  let css = `@keyframes ship{${stops.map(([s, c]) => `${p(s)}%{transform:translateX(${shipX(c)}px)}`).join("")}}.ship{animation:ship ${n(total)}s linear infinite}` +
    `.t{animation-duration:${n(total)}s;animation-iteration-count:infinite;animation-timing-function:linear;transform-box:fill-box;transform-origin:center}`;
  let cells = "", shots = "";
  targets.forEach((s, i) => {
    const h = p(s.hit), end = p(Math.min(s.hit + 0.18, back));
    css += `@keyframes h${i}{0%,${h}%{transform:none;opacity:1}${n((h + end) / 2)}%{transform:scale(1.5);opacity:1}${end}%,${p(back)}%{transform:scale(0);opacity:0}100%{transform:none;opacity:1}}.h${i}{animation-name:h${i}}` +
      `@keyframes s${i}{0%,${n(p(s.fire) - 0.01)}%{opacity:0;transform:none}${p(s.fire)}%{opacity:1;transform:none}${h}%{opacity:1;transform:translateY(${n(Y(s.r) + 4 - shipY + 8)}px)}${n(h + 0.01)}%,100%{opacity:0;transform:none}}.s${i}{animation-name:s${i}}`;
    cells += `<rect class="t h${i}" x="${X(s.c)}" y="${Y(s.r)}" width="${cell}" height="${cell}" fill="${t.levels[s.level]}"/>`;
    shots += `<rect class="t s${i}" x="${n(X(s.c) + 4)}" y="${shipY - 8}" width="4" height="8" fill="${t.gold}" opacity="0"/>`;
  });
  return svg(W, H, "Contribuições do último ano: o personagem atira nos dias com commits", css,
    `<rect width="${W}" height="${H}" rx="10" fill="${t.scene}"/><path fill="${t.empty}" d="${base}"/>${cells}${shots}` +
    `<rect x="21" y="${shipY + 22}" width="804" height="4" fill="${t.ground}"/>` +
    `<g class="ship" transform="translate(${shipX(start)} 0)"><g transform="translate(0 ${shipY})">${hero(px, t)}</g></g>`);
}

const onlyGraph = process.argv[2] === "grafico";
const weeks = await contributions();
for (const [name, t] of Object.entries(THEMES)) {
  save("contribuicoes", name, game(weeks, t));
  if (onlyGraph) continue;
  save("banner", name, banner(t));
  for (const [id, c] of Object.entries(CARDS)) save(`card-${id}`, name, card(c, t));
}
console.log("Imagens geradas em assets/");
