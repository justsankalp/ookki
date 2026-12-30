import {
  fiction,
  bindFiction,
  resetFiction,
  shelfTabs,
  findStory,
} from "./fiction.js";
import c from "./catalog.json";
import { people, brand } from "./home.js";
import { paint } from "./main.js";
import {
  ready,
  latest,
  save,
  value,
  user,
  db,
  syncStatus,
  configured,
  backup,
  copyLocal,
  restore,
} from "./store.js";
import { $, esc as e, icon, toast, edit, media } from "./editor.js";

const prompts = [
  "What did they see that others overlooked?",
  "What circumstances shaped their thinking?",
  "How did they learn?",
  "How did they recognise and attract exceptional people?",
  "Who funded the work and how did they allocate resources?",
  "How did they organise the work and make decisions?",
  "Which decisions accelerated progress?",
  "Where did they fail, and why?",
  "Which conditions would be hard to reproduce today?",
  "What would I adopt, change or reject?",
];
const nav = {
  study: "Today",
  phases: "Phases",
  library: "Library",
  notebook: "Notebook",
  compare: "Compare",
  circle: "Circle",
};
const cases = [
  ...c.cases,
  ...people
    .slice(2)
    .map(([name, type, q, body]) => ["", name, type, body, "", "", q, "", ""]),
];
const notes = () => latest("note/");
const get = (k) => value("note/" + k);
const num = (i) => String(i + 1).padStart(2, "0");
const date = (time) =>
  new Date(time).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const last = () =>
  Number.isInteger(value("current")) && cases[value("current")]
    ? value("current")
    : 0;
const link = (url, label) =>
  /^https?:\/\//i.test(url)
    ? `<a class="source" target="_blank" rel="noopener noreferrer" href="${e(url)}">${e(label)} ↗</a>`
    : "";
const action = (k, label, cls = "text") =>
  `<button class="${cls}" data-edit="${e(k)}">${label}</button>`;
const plus = icon("plus");
const check = (k, label) =>
  `<label class="tick"><input type="checkbox" data-check="${k}" ${value(k) ? "checked" : ""}>${label}</label>`;
const title = (k, name, intro = "") =>
  `<div class="pagehead"><small><span class="line"></span>${k}</small><h1>${name}</h1>${intro ? `<p>${intro}</p>` : ""}</div>`;
const options = (arr, selected) =>
  arr
    .map(
      (x, i) =>
        `<option value="${i}" ${i == selected ? "selected" : ""}>${e(x)}</option>`,
    )
    .join("");
const pick = (id, label, arr, v) =>
  `<label>${label}<select id="${id}">${options(arr, v)}</select></label>`;
const readings = (i) =>
  i < 12
    ? [
        ...c.sources.slice(i * 3, i * 3 + 3),
        [
          null,
          c.further[i][1],
          c.further[i][3],
          c.further[i].slice(4).join(" "),
        ],
      ]
    : [people[i - 10]].map(([, t, , d, l, url]) => [t, l, url, d]);
const progress = (i) =>
  `<span class="muted">${readings(i).filter((_, n) => value("read/" + i + "-" + n)).length}/${readings(i).length} sources · ${prompts.filter((_, n) => get("q-" + i + "-" + n)).length}/10 answers · ${value("review/" + i) ? "Reviewed" : get("decision-" + i) ? "Decision recorded" : "Open"}</span>`;
const caseLink = (i) =>
  `<a class="item row" href="#case/${i}"><div><h3>${cases[i][1]}</h3>${progress(i)}</div>${icon("arrow-right")}</a>`;
const pair = (i) =>
  `<a class="text" href="#compare/${Math.floor(i / 2) * 2}">Compare this pair ${icon("arrow-right")}</a>`;
const byline = (r) =>
  `<small>${date(r.time)}${cases[r.v.caseId] ? " · " + cases[r.v.caseId][1] : ""}</small>`;
function note(r) {
  return `<details class="entry"><summary><div>${byline(r)}${e(r.v.title)}${r.v.files.length ? " " + icon("paperclip") : ""}</div>${plus}</summary>${content(r.v)}${action(r.k.slice(5), "Edit & view history")}</details>`;
}
const content = (v) =>
  `<p class="body">${e(v.body)}</p><p class="muted">${e(v.source)}</p>${v.files.map((f) => media(f)).join("")}`;
const question = (i, n) => {
  let k = "q-" + i + "-" + n,
    r = latest("note/" + k).find((r) => r.k === "note/" + k);
  return `<details class="entry"><summary><span class="num">${r ? icon("check") : num(n)}</span>${prompts[n]}${plus}</summary>${r ? byline(r) + content(r.v) : "<p>What supports your answer? What evidence points the other way?</p>"}${action(k, r ? "Revise answer" : "Write answer")}</details>`;
};
let page,
  id,
  filter = "",
  view = 0,
  stateFilter = 0,
  comparison = [0, 1, 0];
function today() {
  const i = last(),
    p = Math.floor(i / 2),
    d = get("decision-" + i),
    next = readings(i).findIndex((_, n) => !value("read/" + i + "-" + n)),
    first = prompts.findIndex((_, n) => !get("q-" + i + "-" + n));
  const key = !d
    ? "decision-" + i
    : first !== -1
      ? "q-" + i + "-" + first
      : "decision-" + i;
  const focus = get("resume-" + i);
  return `<div class="today"><section>${title(i < 12 ? "Phase " + num(p) + "  /  Weeks " + cases[i][0] : "Independent study", cases[i][1])}
 <h2>${!d || first === -1 ? cases[i][6] : prompts[first]}</h2>
 <p>${!d ? "Make a choice before reading the evidence. You can return to it and see how your thinking changes." : "Bring one piece of evidence to your answer. Leave space for doubt."}</p>
 <div class="tools">${action(key, (!d ? "Write my decision" : first !== -1 ? "Answer question " + (first + 1) : "Revisit my decision") + icon("pen-line"), "btn")}<a class="outline" href="#case/${i}">Open case ${icon("arrow-right")}</a></div>
 </section><aside><small>Study record</small>${progress(i)}
 <hr><small>${next < 0 ? "Sources consulted" : "Next reading"}</small>${next < 0 ? "All complete" : link(readings(i)[next][2], readings(i)[next][1])}
 <hr><small>Where to resume</small><p>${focus ? e(focus.body) : "Leave a line for your next sitting."}</p>${action("resume-" + i, focus ? "Update reminder" : "Leave a reminder")}</aside></div>
 <div class="columns"><section><div class="row"><h2>${i < 12 ? "This phase" : "People"}</h2><a class="text" href="#phases">All phases →</a></div>${(i < 12 ? [2 * p, 2 * p + 1] : [12, 13, 14, 15, 16]).map(caseLink).join("")}</section>
 <section><div class="row"><h2>Recent notes</h2><a href="#notebook" class="text">Notebook →</a></div>${notes().slice(0, 3).map(note).join("") || "<p>Save a thought, draw a diagram or attach a page from your notebook.</p>" + action("new", "+ First note")}</section></div>`;
}
function phases() {
  return (
    title(
      "24 weeks · 12 cases",
      "Six questions to live with.",
      "Choose a case to make it your current study. Adjust the order and close each phase when you’re ready.",
    ) +
    phaseOrder()
      .map((p, n) => {
        const [weeks, , q, test, apply] = c.start[p];
        return `<section class="phase"><div><small>Phase ${num(p)} · Weeks ${weeks}</small><h2>${q}</h2><p>${test}</p><p>${apply}</p>${pair(2 * p)}</div><div>${caseLink(2 * p)}${caseLink(2 * p + 1)}<div class="row">${check("done/" + p, "Phase complete")}${n ? `<button class="text" data-move="${p}">Move up ↑</button>` : ""}</div></div></section>`;
      })
      .join("") +
    "<h2>Further lives</h2>" +
    [12, 13, 14, 15, 16].map(caseLink).join("")
  );
}
function phaseOrder() {
  const a = value("order");
  return Array.isArray(a) &&
    a.length === 6 &&
    new Set(a).size === 6 &&
    a.every((x) => Number.isInteger(x) && x >= 0 && x < 6)
    ? a
    : [0, 1, 2, 3, 4, 5];
}
function studyCase(i) {
  let [weeks, name, topic, origin, how, result, decision, compare] = cases[i],
    d = get("decision-" + i);
  return `<div class="case">${title((weeks ? "Weeks " + weeks + " / " : "") + topic, name)}
 <div class="columns"><section><small>The decision</small><h2>${decision}</h2>
 ${d ? content(d) : "<p>What would you do with the information available at the time?</p>"}
 <div class="tools">${action("decision-" + i, d ? "Revise my decision" : "Write my decision", "btn")}${action("resume-" + i, "Where to resume")}</div>
 <p>${e(get("resume-" + i)?.body)}</p>
 <details><summary>Read the context ${plus}</summary>${[
   origin,
   how,
   result,
   compare,
 ]
   .filter(Boolean)
   .map((s) => "<p>" + s + "</p>")
   .join("")}</details>
 </section><aside><small>Reading desk</small>${readings(i)
   .map(
     ([, name, url, q], n) =>
       `<div class="reading">${link(url, name)}<p>${q}</p>${check("read/" + i + "-" + n, "Consulted")}</div>`,
   )
   .join("")}</aside></div>
 <div class="columns"><section><h2>Ten questions</h2>${progress(i)}${prompts.map((_, n) => question(i, n)).join("")}</section>
 <section><div class="row"><h2>Case notes</h2>${action("new", "+ Add note")}</div><p>Record a new question, disagreement or observation.</p>
 ${notes()
   .filter((r) => r.v.caseId === i && !/^note\/(decision|q|resume)-/.test(r.k))
   .map(note)
   .join("")}
 <hr><small>Review</small><p>Who benefits? Whose time is freed? What happens to the living world? What result would change your mind?</p>
 ${check("review/" + i, "Decision reviewed")}${i < 12 ? pair(i) : '<a class="text" href="#compare">Compare answers →</a>'}
 <hr><a class="outline" href="#phases">Return to phases</a></section></div></div>`;
}
function compare() {
  const [a, b, n] = comparison;
  return (
    title("Two cases · One question", "Compare answers") +
    `<div class="columns">${[a, b]
      .map((i, j) =>
        pick(
          "case" + j,
          j ? "Second case" : "First case",
          cases.map((c) => c[1]),
          i,
        ),
      )
      .join("")}</div>${pick("prompt", "Question", prompts, n)}
 <div class="columns">${[a, b]
   .map((i) => {
     const k = "q-" + i + "-" + n,
       r = notes().find((r) => r.k === "note/" + k);
     return `<section class="answer"><h2><a href="#case/${i}">${cases[i][1]} ↗</a></h2>${r ? byline(r) + content(r.v) : "<p>No answer yet.</p>"}${action(k, r ? "Revise answer" : "Write answer")}</section>`;
   })
   .join(
     "",
   )}</div><small>Working principle</small><p>What would you borrow? Name one objection and an experiment that could prove you wrong.</p>${action("principle-" + a + "-" + b + "-" + n, "Record a principle", "btn")}${notes()
   .filter((r) => r.k === "note/principle-" + a + "-" + b + "-" + n)
   .map(note)
   .join("")}`
  );
}

const states = ["Unread", "Reading", "Finished", "Paused"];
const search = () =>
  `<label class="find">${icon("search")}<input type="search" id="search" aria-label="Search" placeholder="Search titles, people or ideas" value="${e(filter)}"></label>`;
const match = (arr) =>
  arr.join(" ").toLowerCase().includes(filter.toLowerCase().trim());
const views = [
  "Books",
  "Case sources",
  "Longer reads",
  "Technical route",
  "Nuclear",
  "Paired lives",
];
const data = [c.books, c.sources, c.further, c.route, c.nuclear, c.lives];
function resource(row, n) {
  let [a, b, t, d, f, g, h, j, q, url, extra] = row,
    desc = "",
    name = b,
    meta = a,
    id = "resource-" + view + "-" + n;
  if (!view) {
    meta = num(a - 1) + " / " + t + " · " + d + " · " + j;
    name = f;
    desc = `<b>${e(g)}</b><p>${e(q)}</p><div class="tools">${link(url, "Find book")}${link(extra, "Further information")}</div>
 <label>Reading status<select data-state="book/${a}">${options(states, value("book/" + a, 0))}</select></label>`;
  } else if (view < 3) {
    const i = view === 1 ? Math.floor(n / 3) : n;
    desc = `${view === 2 ? e(t) : ""}<p>${e(view === 1 ? d : f + " " + g)}</p><div class="tools">${link(view === 1 ? t : d, "Open source")}<a class="text" href="#case/${i}">Study case →</a></div>${check("read/" + i + "-" + (view === 1 ? n % 3 : 3), "Consulted")}`;
  } else {
    meta =
      view === 5
        ? "Pair " + num(n)
        : "Session " + num(n) + (view === 3 ? " · " + b : "");
    name = view === 5 ? a : view === 3 ? t : b;
    desc = `<p class="body">${e(view === 5 ? b + "\n" + t : view === 3 ? d : t)}</p>${view === 4 ? link(d, "Open reading") : ""}<p>${e(view === 4 ? f : view === 5 ? d : "")}</p><p>${e(view === 4 ? g : f)}</p>${check("session/" + view + "-" + n, "Completed")}`;
  }
  const k = get(id);
  return `<details class="entry"><summary><div><small>${e(meta)}${!view ? " · " + e(states[value("book/" + a, 0)]) : ""}</small>${e(name)}</div>${plus}</summary>${desc}${k ? content(k) : ""}${action(id, k ? "Update notes" : "Add reading notes")}</details>`;
}
const empty = "<p>Nothing here yet. Try another search or add a note.</p>";
function results() {
  if (page === "notebook")
    return (
      notes()
        .filter(({ v }) =>
          match([
            v.title,
            v.body,
            v.source,
            cases[v.caseId]?.[1],
            ...v.files.map((f) => f.name),
          ]),
        )
        .map(note)
        .join("") || empty
    );
  return (
    data[view]
      .map((row, n) =>
        match(row) &&
        (!stateFilter || view || value("book/" + row[0], 0) === stateFilter - 1)
          ? resource(row, n)
          : "",
      )
      .join("") || empty
  );
}
function library() {
  return (
    '<div class="row shelf-heading">' +
    title(
      "Energy · Intelligence · Manufacturing",
      "Library",
      "201 books, 36 case readings and a set of deeper studies. Book numbers connect each session to the shelf.",
    ) +
    shelfTabs() +
    "</div>" +
    `<div class="filters">${pick("view", "Collection", views, view)}${!view ? pick("state", "Show", ["All books", ...states], stateFilter) : ""}${search()}</div><div id="results">${results()}</div>`
  );
}
function notebook() {
  return (
    title(
      "Personal archive",
      "Notebook",
      "Your decisions, questions and reading notes live here. Open an entry to see its earlier versions.",
    ) +
    `<div class="filters">${search()}${action("new", "New note " + plus, "btn")}</div><div id="results">${results()}</div>`
  );
}
function settings() {
  return (
    title("Storage & access", "Your study record") +
    `<div class="columns">
 <section><h2>Backups</h2><p>Export a ZIP with Markdown, original attachments and a JSON history. Keep it private. Restore a trusted archive to merge revisions on another device.</p>
 <div class="tools"><button class="btn" id="export">${icon("download")} Export ZIP</button><button class="outline" id="import">Restore ZIP</button><input id="archive" type="file" hidden accept=".zip"></div><p>Clearing site data can erase local work. This browser keeps a copy even after sign-out. Use a personal device.</p></section>
 <section><h2>${user ? "Signed in" : "Device sync"}</h2>${
   !configured
     ? "<p>Sync is off. Entries stay in this browser on this device. Export regularly to keep another copy.</p>"
     : user
       ? `<p>${e(user.email)} · <span data-sync>${e(syncStatus)}</span></p>
 <p>Saved entries and progress sync automatically. If you studied before signing in, copy those entries to your account once on each device.</p>
 <div class="tools"><button class="btn" id="copy">Copy local entries</button><button class="outline" id="out">Sign out</button></div>
 <details id="change-password"><summary>Change password</summary><form id="change"><label>New password<input type="password" required minlength="8" autocomplete="new-password"></label><button class="btn">Update password</button></form></details>`
       : `<p>Create an Ūkki account here, then confirm your email. Sign in with the same account on each device. You can copy existing local notes after signing in.</p><form id="auth"><label>Email<input type="email" required autocomplete="email"></label><label>Password<input type="password" required minlength="8" autocomplete="current-password"></label><div class="tools"><button class="btn">Sign in</button><button class="outline" id="signup">Create account</button></div><button type="button" class="text" id="forgot">Email a password reset link</button></form><p id="auth-message" role="status"></p>`
 }</section></div>`
  );
}
function circle() {
  return (
    title(
      "Study circle",
      "A question for others",
      user
        ? "Posts are visible to everyone with an account here. Your notebook stays private."
        : "Save a question privately, or sign in to share a post with other readers.",
    ) +
    (user
      ? `<form id="post"><label>Share with all signed-in readers<textarea required maxlength="4000" rows="4"></textarea></label><button class="btn">Share post</button></form><div id="feed"></div>`
      : action("circle", "Save a private question", "btn") +
        ' <a class="outline" href="#settings">Sync settings</a>')
  );
}
async function feed() {
  const { data, error } = await db
    .from("ookki_circle")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if ($("#feed"))
    $("#feed").innerHTML = error
      ? "Could not load discussion."
      : data
          .map(
            (r) =>
              `<article><small>${date(r.created_at)} · ${r.owner_id === user.id ? "You" : "Reader"}</small><p class="body">${e(r.body)}</p>${r.owner_id === user.id ? `<button class="text" data-remove="${e(r.id)}">Withdraw</button>` : ""}</article>`,
          )
          .join("");
}
function openEditor(k) {
  let [kind, a, b, n] = k.split("-"),
    caseId = null,
    title = "",
    fixed = true;
  if (["q", "decision", "resume"].includes(kind)) {
    caseId = Number(a);
    title =
      kind === "q"
        ? prompts[b]
        : kind === "resume"
          ? "Where to resume"
          : cases[a][6];
  } else if (kind === "principle")
    title = cases[a][1] + " × " + cases[b][1] + " · " + prompts[n];
  else if (kind === "fiction" && findStory(a)) title = findStory(a).title;
  else if (kind === "resource") {
    const row = data[a][b];
    title = row[[4, 1, 1, 2, 1, 0][a]];
    if (a == 1 || a == 2) caseId = a == 1 ? Math.floor(b / 3) : Number(b);
  } else {
    fixed = false;
    if (page === "case") caseId = id;
    if (k === "circle") title = "For the study circle";
    if (["circle", "new"].includes(k)) {
      const key = "ookki-new-" + (user?.id || "local") + "-" + k + "-" + caseId;
      k = sessionStorage.getItem(key) || crypto.randomUUID();
      if (get(k)) k = crypto.randomUUID();
      sessionStorage.setItem(key, k);
    }
  }
  edit(
    "note/" + k,
    {
      scope: user?.id || "local",
      caseId,
      title,
      fixed,
      context:
        kind === "fiction"
          ? "Fiction · " + findStory(a)?.author
          : cases[caseId]?.[1],
    },
    render,
  );
}
const app = $("#app");
function render() {
  if (!$(".atlas")) return;
  const expanded = [...app.querySelectorAll("details[open]")].map(
    (el) => el.querySelector("[data-edit]")?.dataset.edit,
  );
  const screen = {
    study: today,
    phases,
    library,
    fiction: () => fiction({ content, options, link, action }),
    notebook,
    compare,
    circle,
    settings,
    case: () => studyCase(id),
  }[page]();
  app.innerHTML = `<div class="atlas wrap"><header>${brand}<nav>${Object.entries(
    nav,
  )
    .map(
      ([k, label]) =>
        `<a href="#${k}" ${page === k || (page === "fiction" && k === "library") || (page === "case" && k === "phases") ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join(
      "",
    )}</nav><div class="pair"><a href="#settings" title="Storage and backups" class="storage" aria-label="Storage and backups">${icon(user ? "cloud" : "cloud-off")} <span id="status">${e(syncStatus)}</span></a>${action("new", plus + " Note", "btn")}</div></header><main id="content" tabindex="-1">${screen}</main><footer class="row"><a href="#home">← The vision</a><div class="muted">${user ? "<span data-sync>" + e(syncStatus) + "</span>" : "Saved in this browser only · Export regularly"}</div><a href="#settings">Storage & backups ${icon("settings")}</a></footer></div>`;
  for (let el of app.querySelectorAll("details"))
    if (
      expanded.includes(el.querySelector("[data-edit]")?.dataset.edit) &&
      el.querySelector("[data-edit]")
    )
      el.open = true;
  paint();
  if (page === "fiction") bindFiction(app, paint, render);
  if ($("#search"))
    $("#search").oninput = (ev) => {
      filter = ev.target.value;
      $("#results").innerHTML = results();
      paint();
    };
  if ($("#export")) {
    $("#export").onclick = backup;
    $("#import").onclick = () => $("#archive").click();
    $("#archive").onchange = async (ev) => {
      try {
        if (ev.target.files.length) {
          await restore(ev.target.files[0]);
          render();
          toast("Archive checked. Open your notebook to review.");
        }
      } catch {
        toast("Unable to restore this archive.");
      }
    };
  }
  if ($("#copy"))
    $("#copy").onclick = async () => {
      try {
        const count = await copyLocal();
        if (count !== null) {
          render();
          toast(
            count ? "Local entries copied" : "No new local entries to copy.",
          );
        }
      } catch {
        toast("Could not copy entries. Check storage and try again.");
      }
    };
  if ($("#change"))
    $("#change").onsubmit = async (ev) => {
      ev.preventDefault();
      const { error } = await db.auth.updateUser({
        password: ev.target.elements[0].value,
      });
      if (!error) ev.target.reset();
      toast(error ? error.message : "Password updated");
    };
  if ($("#forgot"))
    $("#forgot").onclick = async (ev) => {
      const email = $("#auth").elements[0];
      if (!email.reportValidity()) return;
      ev.target.disabled = true;
      const { error } = await db.auth.resetPasswordForEmail(email.value);
      ev.target.disabled = false;
      if ($("#auth-message"))
        $("#auth-message").textContent = error
          ? error.message
          : "Check your email for the reset link.";
    };
  if ($("#auth"))
    $("#auth").onsubmit = async (ev) => {
      ev.preventDefault();
      const [email, password] = ev.target.elements;
      const register = ev.submitter?.id === "signup";
      const message = $("#auth-message");
      message.textContent = register ? "Creating your account…" : "Signing in…";
      if (ev.submitter) ev.submitter.disabled = true;
      const { error } = await db.auth[
        register ? "signUp" : "signInWithPassword"
      ]({ email: email.value, password: password.value });
      if (ev.submitter) ev.submitter.disabled = false;
      message.textContent = error
        ? error.message
        : register
          ? "Check your email to confirm your Ūkki account."
          : "Signed in.";
    };
  if ($("#out"))
    $("#out").onclick = async () => {
      const { error } = await db.auth.signOut();
      if (error) toast(error.message);
    };
  if ($("#post")) {
    feed();
    $("#post").onsubmit = async (ev) => {
      ev.preventDefault();
      const t = ev.target.querySelector("textarea");
      const { error } = await db.from("ookki_circle").insert({ body: t.value });
      if (error) toast(error.message);
      else {
        t.value = "";
        feed();
      }
    };
  }
}
app.addEventListener("click", async (ev) => {
  const b = ev.target.closest(".atlas button");
  if (!b) return;
  const { edit, move, remove } = b.dataset;
  if (edit) openEditor(edit);
  if (move !== undefined) {
    const a = phaseOrder().slice(),
      i = a.indexOf(Number(move));
    if (i > 0) {
      a.splice(i, 1);
      a.splice(i - 1, 0, Number(move));
      await save("order", a);
      render();
    }
  }
  if (remove && confirm("Withdraw this post?")) {
    const { error } = await db.from("ookki_circle").delete().eq("id", remove);
    if (error) toast(error.message);
    else feed();
  }
});
app.addEventListener("change", async (ev) => {
  const t = ev.target;
  if (!t.closest(".atlas")) return;
  const { check, state } = t.dataset;
  if (check) await save(check, t.checked);
  else if (state) await save(state, Number(t.value));
  else if (["case0", "case1", "prompt"].includes(t.id))
    comparison[["case0", "case1", "prompt"].indexOf(t.id)] = +t.value;
  else if (t.id === "view") {
    view = +t.value;
    filter = "";
    stateFilter = 0;
  } else if (t.id === "state") stateFilter = +t.value;
  else return;
  render();
});
addEventListener("atlas-refresh", () => {
  if (
    !$("#post") &&
    !$("#auth") &&
    !$("#change input:focus") &&
    !$("#search:focus") &&
    !$("#story-search:focus")
  )
    render();
});
export async function draw(name, arg) {
  const callback = /^(access_token|error|error_code)=/.test(name);
  const recovery =
    callback &&
    new URLSearchParams(location.hash.slice(1)).get("type") === "recovery";
  await ready;
  if (callback) {
    history.replaceState(null, "", location.pathname + "#settings");
    name = "settings";
    if (!user)
      toast(
        "This email link may have expired. Sign in or request another link.",
      );
  }
  if (location.hash.slice(1).split("/")[0] !== name) return;
  if (name === "fiction") resetFiction(arg, page !== "fiction");
  page =
    Object.hasOwn(nav, name) || ["case", "settings", "fiction"].includes(name)
      ? name
      : "study";
  id = Number.isInteger(+arg) && cases[+arg] ? +arg : 0;
  if (name === "case" && value("current") !== id) await save("current", id);
  if (location.hash.slice(1).split("/")[0] !== name) return;
  if (name === "compare" && arg && id < 12) comparison = [id, id + 1, 0];
  filter = "";
  document.title =
    (nav[page] ||
      (page === "fiction"
        ? arg === "solarpunk" || findStory(arg)?.mood === "Solarpunk"
          ? "Solarpunk"
          : "Fiction"
        : "") ||
      (page === "case" ? cases[id][1] : "Storage")) + " · Ūkki";
  app.innerHTML = '<div class="atlas"></div>';
  render();
  scrollTo({ top: 0, behavior: "instant" });
  if (recovery && $("#change-password")) {
    $("#change-password").open = true;
    $("#change input").focus();
  }
}
