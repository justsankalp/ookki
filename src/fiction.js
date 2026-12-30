import original from "./fiction.json";
import solar from "./solarpunk.json";
import "./fiction.css";
import { value } from "./store.js";
import { esc as e, icon } from "./editor.js";

const books = [
  ...original,
  ...solar.map((b) => ({ mood: "Solarpunk", from: "English", ...b })),
];
const moods = ["All", ...new Set(original.map((b) => b.mood))];
const genres = [...moods, "Solarpunk"];
const freeRead = (b) => b.free || b.url.includes("gutenberg.org");
const countFree = solar.filter(freeRead).length;
const countNovels = solar.filter((b) => b.format === "Novel").length;
const formats = [
  "All formats",
  "Short story",
  "Novella",
  "Novel",
  "Collection",
];
const isSolar = (b) => b.mood === "Solarpunk";
const statuses = ["Unread", "For later", "Reading", "Finished", "Paused"];
const inks = [
  "#133e38",
  "#263755",
  "#aa462a",
  "#704333",
  "#722f3c",
  "#175568",
  "#245b40",
];
const pigments = [
  "#edab63",
  "#f2c783",
  "#ffc189",
  "#f4c782",
  "#eba676",
  "#a6d3bb",
  "#ffcf72",
];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const line = (d) => `<path d="${d}"/>`;
const disc = (x, y, r) =>
  `<circle fill="currentColor" stroke="none" cx="${x}" cy="${y}" r="${r}"/>`;
const rings = (x, y, r) =>
  repeat(3, (i) => `<circle cx="${x}" cy="${y}" r="${r + i * 3}"/>`);
const rosette = (n, shape) =>
  repeat(
    n,
    (i) => `<g transform="rotate(${(360 * i) / n} 80 80)">${shape}</g>`,
  );
// Original motifs for the cloth bindings.
function motif(mood) {
  switch (mood) {
    case "Solarpunk":
      return (
        repeat(
          23,
          (i) =>
            `<path transform="rotate(${i * 8 - 88} 80 69)" d="M80 38V${i % 2 ? 25 : 16}"/>`,
        ) +
        rings(80, 69, 19) +
        disc(80, 69, 13) +
        `<path fill="var(--cloth)" d="M12 99Q29 57 84 86Q117 56 148 95Q88 112 12 99Z"/>` +
        repeat(6, (i) =>
          line(
            `M${13 + i * 6} ${94 + i * 6} Q52 ${65 + i * 7} ${116 - i * 3} ${106 + i * 6}`,
          ),
        ) +
        repeat(5, (i) =>
          line(
            `M${88 + 5 * i} ${87 + 5 * i}Q${117 + 3 * i} ${66 + 9 * i} ${146 - i * 2} ${91 + 7 * i}`,
          ),
        ) +
        line(
          "M80 103V66 M80 90Q52 91 49 65Q77 65 80 90 M80 90Q108 91 111 65Q83 65 80 90 M49 65L80 90L111 65",
        )
      );
    case "Mystery":
      return (
        rings(80, 69, 49) +
        line("M80 133V25 M65 134Q80 129 80 112Q80 129 95 134Z") +
        repeat(
          4,
          (i) =>
            `<g transform="translate(80 ${106 - i * 20}) scale(${1 - i * 0.118})">${[
              -1, 1,
            ]
              .map(
                (sign) => `<g transform="scale(${sign} 1)">
  <path d="M0 0Q19 -30 45 -32 Q36 -6 0 0Z" fill="var(--cloth)"/>
  <path d="M0 0Q28 -11 45 -32 M20 -11l13 -2M25 -14l6 -13M14 -7l5 -13"/>
  ${disc(46, -37, 2)}</g>`,
              )
              .join("")}</g>`,
        ) +
        disc(80, 24, 4) +
        line("M16 134H144M40 139H120")
      );
    case "Science fiction":
      return (
        repeat(
          6,
          (i) =>
            `<ellipse cx="80" cy="80" rx="29" ry="66" transform="rotate(${i * 30} 80 80)"/>`,
        ) +
        rings(80, 80, 15) +
        disc(80, 80, 8) +
        disc(80, 14, 4) +
        disc(113, 137, 4) +
        disc(23, 113, 4)
      );
    case "Adventure":
      return (
        disc(94, 52, 30) +
        `<path fill="var(--cloth)" d="M12 105L58 37L80 74L101 57L149 105Z M35 71L54 63L60 72L64 60L72 61 M55 105L80 74L97 105 M12 105L49 74L61 96 M106 105L121 85"/>` +
        repeat(6, (i) => line(`M${18 + i * 7} ${111 + i * 5}h${124 - i * 14}`))
      );
    case "Historical":
      return (
        rings(80, 74, 51) +
        disc(80, 21, 4) +
        `<path fill="var(--cloth)" d="M27 133V86L36 76L45 86V110H52V63L63 53Q65 39 80 27Q95 39 97 53L108 63V110H115V86L124 76L133 86V133Z"/>` +
        line(
          "M19 133H141M36 139H124M52 64H108M63 53H97M52 73H108M35 110H52M108 110H125",
        ) +
        repeat(3, (i) => line(`M${58 + i * 16} 133v-38q0-6 6-10q6 4 6 10v38`))
      );
    case "Humour":
      return (
        rosette(16, line("M80 28V11M73 26L71 18")) +
        rings(80, 80, 42) +
        line(
          "M47 78Q56 62 68 76M92 76Q102 62 113 78M83 66L76 89H85M59 96Q86 115 104 87",
        ) +
        disc(55, 85, 2) +
        disc(105, 85, 2)
      );
    default:
      return (
        rosette(
          12,
          line("M80 80Q51 48 80 17Q109 48 80 80Z M80 63V26") + disc(80, 12, 2),
        ) +
        rings(80, 80, 20) +
        disc(80, 80, 8)
      );
  }
}
const solarCloth = {
  "Short story": "#245b40",
  Novella: "#134a4c",
  Novel: "#354d33",
  Collection: "#775227",
};
function binding(book, large = false) {
  const index = genres.indexOf(book.mood) - 1;
  return `<div class="binding${large ? " binding-large" : ""}" aria-hidden="true" style="--cloth:${solarCloth[book.format] || inks[index]};--gilt:${pigments[index]}">
 ${large ? "<span>Ū K K I &nbsp; ✦ &nbsp; F I C T I O N</span>" : ""}<svg viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="${large ? 1.3 : 3}">${motif(book.mood)}</svg>
 ${large ? `<span>${e(book.kind || book.mood)}</span>` : ""}</div>`;
}
export const shelfTabs = (
  fiction = false,
  solarpunk = false,
) => `<nav class="shelf-tabs" aria-label="Library shelves">
<a href="#library" ${fiction ? "" : 'aria-current="page"'}>Study</a>
<a href="#fiction" ${fiction && !solarpunk ? 'aria-current="page"' : ""}>Fiction</a>
<a href="#fiction/solarpunk" ${solarpunk ? 'aria-current="page"' : ""}>Solarpunk</a></nav>`;
export const findStory = (id) => books.find((b) => b.id === id);
const status = (b) => value("fiction/" + b.id, 0);
let current = books[0],
  mood = 0,
  solarShelf = false,
  freeOnly = false,
  coreOnly = false,
  hideSequels = false,
  format = 0,
  reading = 0,
  query = "";
export function resetFiction(id, entering) {
  const selection = findStory(id);
  if (entering || !selection || (solarShelf && !isSolar(selection))) {
    solarShelf = id === "solarpunk" || !!(selection && isSolar(selection));
    mood = reading = format = 0;
    query = "";
    const filters = id === "solarpunk" ? location.hash.split("/").slice(2) : [];
    coreOnly = filters.includes("only");
    freeOnly = filters.includes("free");
    hideSequels = false;
    if (
      solarShelf &&
      (selection
        ? selection.format === "Novel"
        : !filters.length || filters.includes("novels"))
    )
      format = formats.indexOf("Novel");
  }
  const pool = matches();
  current =
    selection ||
    pool.find((b) => status(b) === 2) ||
    pool.find((b) => status(b) !== 3) ||
    pool[0] ||
    books[0];
}
function matches() {
  const needle = query.trim().toLowerCase();
  return books.filter(
    (b) =>
      (solarShelf ? isSolar(b) : !mood || moods[mood] === b.mood) &&
      (!freeOnly || freeRead(b)) &&
      (!coreOnly || !b.kind) &&
      (!hideSequels || !b.volume || b.volume === 1) &&
      (!format || b.format === formats[format]) &&
      (!reading || status(b) === reading - 1) &&
      [b.title, b.author, b.mood, b.from, b.pitch, b.kind, b.format, b.series]
        .join(" ")
        .toLowerCase()
        .includes(needle),
  );
}
function genre(b) {
  return [b.kind || b.mood, b.format, b.volume && "Book " + b.volume]
    .filter(Boolean)
    .map(e)
    .join(" · ");
}
function listing() {
  const list = matches();
  return `<div class="row shelf-count"><small aria-live="polite">${list.length} ${list.length === 1 ? "title" : "titles"}</small>
 <button class="text" data-clear>Clear filters</button></div>
 <div class="story-list">${
   list
     .map(
       (
         b,
       ) => `<a href="#fiction/${b.id}" ${current.id === b.id ? 'aria-current="true"' : ""}>
 ${binding(b)}<div><small>${genre(b)}${freeRead(b) ? " · Free" : ""}${status(b) ? " · " + e(statuses[status(b)]) : ""}</small>
 <h3>${e(b.title)}</h3><span>${e(b.author)}${b.from !== "English" ? " · From " + e(b.from) : ""}</span></div>${icon("arrow-right")}</a>`,
     )
     .join("") ||
   "<p>Nothing on this shelf matches yet. Try another title or clear the filters.</p>"
 }</div>`;
}
export function fiction({ content, options, link, action }) {
  const b = current,
    k = "fiction-" + b.id,
    note = value("note/" + k);
  const label =
    b.label ||
    (freeRead(b)
      ? "Read free"
      : b.id === "soul"
        ? "Read excerpt"
        : b.id === "hob"
          ? "Explore the artwork"
          : "Book details");
  return `<section class="stories">
 <div class="row fiction-heading"><h1>${solarShelf ? "Solarpunk" : 'Fiction <em lang="ta">கதைகள்</em>'}</h1>${shelfTabs(true, solarShelf)}</div>
 <section class="story-pick" aria-label="Selected book">
 <div class="story-art">${binding(b, true)}</div>
 <div class="story-copy"><div class="pocket">${binding(b)}</div><small>${genre(b)} · ${b.from === "English" ? "English original" : "Translated from " + e(b.from)}</small>
 <h2 tabindex="-1" id="story-title" aria-live="polite">${e(b.title)}</h2>
 <div class="story-by">by ${e(b.author)}${b.series ? " · " + e(b.series) : ""}</div>
 <p>${e(b.pitch)}</p>
 <div class="tools"><button class="btn" data-surprise>${icon("shuffle")} Surprise me</button>
 ${link(b.url, label)}
 ${b.format === "Short story" ? "" : link("https://search.worldcat.org/search?q=" + encodeURIComponent(b.title + " " + b.author.split(",")[0].split(" and fellow")[0]), "Find a copy")}</div>
 <div class="story-actions"><label>My shelf<select data-state="fiction/${b.id}">${options(statuses, status(b))}</select></label>
 ${action(k, icon("pen-line") + (note ? " Edit note" : " Add note"))}</div>
 ${note ? `<details class="story-note"><summary>My note ${icon("plus")}</summary>${content(note)}</details>` : ""}
 </div></section>
 <div class="row stories-intro"><h2>${solarShelf ? "Solarpunk & related fiction" : "Browse the shelf"}</h2><span>${solarShelf ? countNovels + " novels · " + solar.length + " titles overall · " + countFree + " free" : books.length + " titles in English · " + books.filter((b) => b.from !== "English").length + " in translation"}</span></div>
 <div class="story-moods" aria-label="Shelf filters" role="group">${solarShelf ? `<button data-core aria-pressed="${coreOnly}">Solarpunk only</button><button data-starts aria-pressed="${hideSequels}">Hide sequels</button><button data-free aria-pressed="${freeOnly}">Free to read</button>` : moods.map((m, i) => `<button data-mood="${i}" aria-pressed="${i === mood}">${m}</button>`).join("") + '<a href="#fiction/solarpunk">Solarpunk ↗</a>'}</div>
 <div class="filters"><label class="find">${icon("search")}<input type="search" id="story-search" aria-label="Search fiction" placeholder="Title, author, series or language" value="${e(query)}"></label>
 ${solarShelf ? `<select id="story-format" aria-label="Format">${options(formats, format)}</select>` : ""}
 <select id="story-state" aria-label="Filter my shelf">${options(["All statuses", ...statuses], reading)}</select></div>
 <div id="story-results">${listing()}</div></section>`;
}
export function bindFiction(root, paint, render) {
  const refresh = () => {
    root.querySelector("#story-results").innerHTML = listing();
    paint();
    updateSurprise();
  };
  const chooser = root.querySelector("[data-surprise]");
  const choices = () => matches().filter((b) => b.id !== current.id);
  function updateSurprise() {
    chooser.disabled = !choices().length;
    chooser.title = chooser.disabled
      ? "No other matches. Try clearing a filter."
      : "Pick from the filtered shelf";
  }
  updateSurprise();
  if (solarShelf) {
    root.querySelector("#story-format").onchange = (ev) => {
      format = +ev.target.value;
      refresh();
    };
    root.querySelector("[data-core]").onclick = (ev) => {
      coreOnly = !coreOnly;
      ev.currentTarget.setAttribute("aria-pressed", coreOnly);
      refresh();
    };
    root.querySelector("[data-starts]").onclick = (ev) => {
      hideSequels = !hideSequels;
      ev.currentTarget.setAttribute("aria-pressed", hideSequels);
      refresh();
    };
    root.querySelector("[data-free]").onclick = (ev) => {
      freeOnly = !freeOnly;
      ev.currentTarget.setAttribute("aria-pressed", freeOnly);
      refresh();
    };
  }
  root.querySelector("#story-search").oninput = (ev) => {
    query = ev.target.value;
    refresh();
  };
  root.querySelector("#story-state").onchange = (ev) => {
    reading = +ev.target.value;
    refresh();
  };
  root.querySelectorAll("[data-mood]").forEach(
    (btn) =>
      (btn.onclick = () => {
        mood = +btn.dataset.mood;
        root
          .querySelectorAll("[data-mood]")
          .forEach((el) => el.setAttribute("aria-pressed", el === btn));
        refresh();
      }),
  );
  root.querySelector("#story-results").onclick = (ev) => {
    if (ev.target.closest("[data-clear]")) {
      mood = reading = format = 0;
      freeOnly = coreOnly = hideSequels = false;
      query = "";
      render();
      root.querySelector("#story-search").focus({ preventScroll: true });
    }
    if (ev.target.closest("a[aria-current]")) {
      ev.preventDefault();
      root.querySelector("#story-title").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };
  root.querySelector("[data-surprise]").onclick = () => {
    const others = choices();
    if (!others.length) return;
    const pool = others.filter((b) => status(b) !== 3);
    const available = pool.length ? pool : others;
    location.hash =
      "fiction/" + available[Math.floor(Math.random() * available.length)].id;
  };
}
