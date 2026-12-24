import { journal, value, save, download } from "./store.js";
import { paint } from "./main.js";
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const $ = (s) => document.querySelector(s);
const dialog = $("dialog");
let timer;
export function toast(text) {
  clearTimeout(timer);
  $("#toast").textContent = text;
  timer = setTimeout(() => ($("#toast").textContent = ""), 4500);
}
export const icon = (n) => '<i data-lucide="' + n + '"></i>';
export function media(f, i) {
  const src = esc(f.data);
  return `<div class="media">${/^data:image\/(png|jpe?g|webp|gif);/i.test(src) ? `<img src="${src}" alt="${esc(f.name)}">` : /^data:audio\//i.test(src) ? `<audio controls src="${src}"></audio>` : ""}<a download="${esc(f.name)}" href="${src}">${esc(f.name)} ↓</a>${i === undefined ? "" : `<button type="button" data-remove="${i}">Remove</button>`}</div>`;
}
export function edit(k, seed, after) {
  const v = value(k) || seed;
  let files = [...(v.files || [])],
    rec,
    stream,
    changed = false,
    active = true,
    stopTimer,
    writing = false;
  const draftKey = "draft/" + k;

  dialog.innerHTML = `<form id="entry"><div class="row"><small>${esc(seed.context || "Private notebook")}</small><button id="exit" type="button" aria-label="Close">${icon("x")}</button></div>
 ${seed.fixed ? `<h3>${esc(seed.title)}</h3>` : `<label>Title<input id="title" maxlength="180" value="${esc(v.title)}" placeholder="Give your thought a name"></label>`}
 <label>Your thoughts<textarea rows="5" placeholder="What do you see differently now?" id="thought">${esc(v.body)}</textarea></label>
 <label>Source or page reference<input id="source" value="${esc(v.source)}" placeholder="Book, page, or link"></label>
 <div class="tools"><button id="attach" type="button">${icon("paperclip")} File or photo</button><input id="file" hidden type="file" multiple>
 <button id="sketch" type="button">${icon("pen-line")} Draw</button><button id="record" type="button">${icon("mic")} Record</button></div>
 <div id="drawing" hidden><canvas width="1200" height="700" aria-label="Sketch pad"></canvas><div class="row"><button type="button" id="clear">Clear</button><button type="button" id="use">Attach sketch</button></div></div>
 <div id="files"></div><p class="muted" id="hint">8 MB total per entry. Save to keep attachments.</p>
 <div class="row"><button type="button" id="history">Earlier versions</button><button class="btn">Save entry</button></div>
 <div id="versions" hidden></div></form>`;
  dialog.showModal();
  paint();
  const hint = (s) => ($("#hint").textContent = s);
  const getText = () => ({
    title: seed.fixed ? seed.title : $("#title").value.trim(),
    body: $("#thought").value,
    source: $("#source").value.trim(),
  });
  const signal = () => {
    changed = true;
  };
  let pending = Promise.resolve();
  $("#entry").oninput = () => {
    signal();
    const d = getText();
    pending = pending
      .then(() => saveDraft(d))
      .catch(() => hint("Draft could not be saved. Export a backup."));
  };
  // Draft text lives only in this tab until the user saves.
  function saveDraft(d) {
    sessionStorage.setItem(sessionKey, JSON.stringify(d));
    hint("Draft text saved in this tab. Save entry to keep attachments.");
  }
  const sessionKey = "ookki/" + seed.scope + "/" + draftKey;
  let recent = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
  if (recent) {
    if ($("#title")) $("#title").value = recent.title;
    $("#thought").value = recent.body;
    $("#source").value = recent.source;
    hint("Recovered draft text. Reattach unsaved files.");
  }
  const fileList = () => {
    $("#files").innerHTML = files.map(media).join("");
  };
  fileList();
  $("#files").onclick = (e) => {
    if (e.target.dataset.remove !== undefined) {
      files.splice(+e.target.dataset.remove, 1);
      fileList();
      signal();
    }
  };
  const append = (name, data) => {
    if (data.length + files.reduce((a, f) => a + f.data.length, 0) > 11184900) {
      hint("Over 8 MB. Please attach a smaller file.");
      return false;
    }
    files.push({ name, data });
    fileList();
    signal();
    hint("Attachment ready. Save to keep it.");
    return true;
  };
  async function attach(file) {
    if (file.size > 8388608) {
      hint("This file is larger than 8 MB.");
      return;
    }
    writing = true;
    try {
      let result = await new Promise((ok, fail) => {
        const reader = new FileReader();
        reader.onload = () => ok(reader.result);
        reader.onerror = fail;
        reader.readAsDataURL(file);
      });
      if (active) append(file.name, result);
    } finally {
      writing = false;
    }
  }
  $("#attach").onclick = () => $("#file").click();
  $("#file").onchange = async (e) => {
    for (const f of e.target.files) await attach(f);
    e.target.value = "";
  };
  const c = $("canvas"),
    ctx = c.getContext("2d");
  const clear = () => {
    ctx.fillStyle = "#fffdf5";
    ctx.fillRect(0, 0, c.width, c.height);
    c.dataset.ink = "";
  };
  clear();
  $("#sketch").onclick = () => {
    $("#drawing").hidden = !$("#drawing").hidden;
  };
  $("#clear").onclick = clear;
  $("#use").onclick = () => {
    if (c.dataset.ink && append("drawing.png", c.toDataURL())) {
      clear();
      $("#drawing").hidden = true;
    }
  };
  const pos = (e) => {
    let r = c.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * c.width) / r.width,
      ((e.clientY - r.top) * c.height) / r.height,
    ];
  };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(...pos(e));
    ctx.strokeStyle = "#153e38";
    ctx.lineCap = "round";
    ctx.lineWidth = e.pointerType === "pen" ? 2 + 7 * e.pressure : 4;
    c.dataset.ink = "1";
    signal();
  };
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId)) {
      ctx.lineTo(...pos(e));
      ctx.stroke();
    }
  };
  const stop = () => {
    clearTimeout(stopTimer);
    if (rec?.state === "recording") {
      writing = true;
      rec.stop();
    }
    stream?.getTracks().forEach((t) => t.stop());
  };
  $("#record").onclick = async () => {
    if (rec?.state === "recording") {
      stop();
      return;
    }
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices) throw Error();
      const button = $("#record");
      button.disabled = true;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active) {
        stop();
        return;
      }
      rec = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
      let data = [];
      rec.ondataavailable = (e) => data.push(e.data);
      rec.onstop = async () => {
        if (!active) return;
        const ext = rec.mimeType.includes("mp4")
          ? "m4a"
          : rec.mimeType.includes("ogg")
            ? "ogg"
            : "webm";
        button.textContent = "Record";
        await attach(
          new File(data, "voice." + ext, { type: rec.mimeType.split(";")[0] }),
        );
      };
      rec.start();
      signal();
      button.disabled = false;
      button.textContent = "● Stop recording";
      hint("Recording for up to 5 minutes. Stop to attach.");
      stopTimer = setTimeout(stop, 300000);
    } catch {
      stop();
      if (active) {
        $("#record").disabled = false;
        hint("Microphone unavailable. Allow access or attach an audio file.");
      }
    }
  };
  $("#history").onclick = () => {
    let el = $("#versions");
    el.hidden = !el.hidden;
    el.innerHTML =
      journal
        .filter((r) => r.k === k && r.v)
        .map(
          (r) =>
            `<article><small>${new Date(r.time).toLocaleString()}</small><b>${esc(r.v.title)}</b><p>${esc(r.v.body)}</p>${esc(r.v.source)}${r.v.files.map((f) => media(f)).join("")}</article>`,
        )
        .join("") || "No saved versions yet.";
  };
  dialog.oncancel = (e) => {
    if (
      changed &&
      !confirm(
        "Close? Unsaved files and drawings will be lost. Draft text stays in this tab.",
      )
    )
      e.preventDefault();
  };
  $("#exit").onclick = () => {
    if (
      !changed ||
      confirm(
        "Close? Unsaved files and drawings will be lost. Draft text stays in this tab.",
      )
    )
      dialog.close();
  };
  dialog.onclose = () => {
    active = false;
    stop();
  };
  $("#entry").onsubmit = async (e) => {
    e.preventDefault();
    if (rec?.state === "recording" || writing)
      return hint("Stop recording and wait for attachments first.");
    if (c.dataset.ink) {
      if (!append("drawing.png", c.toDataURL())) return;
      clear();
    }
    const d = getText();
    if (!d.body.trim() && !files.length && !d.source)
      return hint("Add text, a source or an attachment first.");
    const submit = $("#entry .btn");
    submit.disabled = true;
    try {
      await pending;
      await save(k, {
        ...d,
        title: d.title || "Untitled note",
        files,
        caseId: v.caseId ?? seed.caseId ?? null,
      });
      sessionStorage.removeItem(sessionKey);
      dialog.close();
      toast("Entry saved");
      after();
    } catch {
      submit.disabled = false;
      hint("Unable to save. Check device storage and try again.");
    }
  };
}
