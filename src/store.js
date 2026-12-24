import { createStore, setMany, values } from "idb-keyval";
import { strToU8, zipSync, strFromU8, unzipSync } from "fflate";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export let db,
  user,
  syncStatus = "On this device",
  journal = [];
export const configured = !!(url && key);
let local,
  busy = false;
function status(s) {
  syncStatus = s;
  document
    .querySelectorAll("#status, [data-sync]")
    .forEach((tag) => (tag.textContent = s));
}
function sort() {
  journal.sort((a, b) => b.time - a.time || b.id.localeCompare(a.id));
}
export function value(k, d = null) {
  return journal.find((r) => r.k === k)?.v ?? d;
}
export function latest(prefix) {
  const keys = new Map();
  for (const r of journal)
    if (r.k.startsWith(prefix) && !keys.has(r.k)) keys.set(r.k, r);
  return [...keys.values()].filter((r) => r.v !== null);
}
export const ready = (async () => {
  if (configured) {
    const { createClient } = await import("@supabase/supabase-js");
    db = createClient(url, key);
    user = (await db.auth.getSession()).data.session?.user;
    db.auth.onAuthStateChange((event, session) => {
      if (event !== "INITIAL_SESSION" && session?.user?.id !== user?.id)
        location.reload();
    });
  }
  local = createStore("ookki-v1-" + (user?.id || "local"), "revisions");
  journal = await values(local);
  sort();
  if (user) {
    sync();
    addEventListener("online", sync);
    addEventListener("focus", sync);
    setInterval(() => {
      if (!document.hidden) sync();
    }, 30000);
  }
})();
const channel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("ookki-update")
    : null;
if (channel)
  channel.onmessage = async () => {
    await ready;
    await refresh();
  };
async function refresh() {
  const seen = new Set(journal.map((r) => r.id));
  const added = (await values(local)).filter((r) => !seen.has(r.id));
  if (added.length) {
    journal.push(...added);
    sort();
    dispatchEvent(new Event("atlas-refresh"));
  }
}
async function commit(rows) {
  await setMany(
    rows.map((r) => [r.id, r]),
    local,
  );
  journal.push(...rows);
  sort();
  channel?.postMessage(true);
  if (user) sync();
}
export const save = (k, v) =>
  commit([{ k, v, id: crypto.randomUUID(), time: Date.now() }]);
async function sync() {
  if (!user || busy) return;
  busy = true;
  status("Syncing…");
  try {
    const known = new Set(journal.map((r) => r.id)),
      remote = new Set();
    for (let start = 0; ; start += 500) {
      const { data, error } = await db
        .from("ookki_log")
        .select("id")
        .eq("owner_id", user.id)
        .order("id")
        .range(start, start + 499);
      if (error) throw error;
      data.forEach((r) => remote.add(r.id));
      if (data.length < 500) break;
    }
    for (const id of remote)
      if (!known.has(id)) {
        const { data, error } = await db
          .from("ookki_log")
          .select("payload")
          .eq("owner_id", user.id)
          .eq("id", id)
          .single();
        if (error) throw error;
        await setMany([[id, { ...data.payload, id }]], local);
      }
    await refresh();
    for (const { id, ...payload } of journal.slice().reverse())
      if (!remote.has(id)) {
        const { error } = await db
          .from("ookki_log")
          .insert({ owner_id: user.id, id, payload });
        if (error && error.code !== "23505") throw error;
        remote.add(id);
      }
    status(journal.every((r) => remote.has(r.id)) ? "Synced" : "Sync pending");
  } catch {
    status("Sync pending · retrying");
  } finally {
    busy = false;
  }
}
export function download(data, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function backup() {
  const files = {
    "atlas.json": strToU8(JSON.stringify({ version: 1, journal })),
  };
  let text = "# Ūkki\n";
  for (const { v, time, id } of latest("note/")) {
    text +=
      "\n## " +
      v.title +
      "\n\n" +
      new Date(time).toISOString() +
      "\n\n" +
      v.body +
      "\n\n" +
      (v.source || "") +
      "\n";
    for (const [i, f] of v.files.entries()) {
      const path =
        "media/" + id + "-" + i + "-" + f.name.replace(/[^\w.-]/g, "_");
      files[path] = Uint8Array.from(atob(f.data.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
      text += "\n[Attachment](" + path + ")\n";
    }
  }
  files["Notebook.md"] = strToU8(text);
  download(
    new Blob([zipSync(files, { level: 1 })], { type: "application/zip" }),
    "ookki-" + new Date().toISOString().slice(0, 10) + ".zip",
  );
}
export async function copyLocal() {
  if (!user) return 0;
  const records = await values(createStore("ookki-v1-local", "revisions"));
  const ids = new Set(journal.map((r) => r.id));
  const missing = records.filter((r) => !ids.has(r.id));
  if (!missing.length) return 0;
  if (
    !confirm(
      "Copy " +
        missing.length +
        " local changes, including earlier versions and files, to " +
        user.email +
        "? A local copy will remain.",
    )
  )
    return null;
  await commit(missing);
  return missing.length;
}
export async function restore(file) {
  const z = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter: (f) => f.name === "atlas.json" && f.originalSize < 250000000,
  });
  const a = JSON.parse(strFromU8(z["atlas.json"]));
  const uu = /^[a-f0-9-]{36}$/;
  if (
    a.version !== 1 ||
    !Array.isArray(a.journal) ||
    !a.journal.every(
      (r) =>
        uu.test(r.id) &&
        Number.isSafeInteger(r.time) &&
        r.time > 0 &&
        r.time < 8640000000000000 &&
        typeof r.k === "string" &&
        /^[\w/-]+$/.test(r.k) &&
        (!r.k.startsWith("note/") ||
          r.v === null ||
          (typeof r.v?.body === "string" &&
            typeof r.v.title === "string" &&
            Array.isArray(r.v.files) &&
            r.v.files.every(
              (f) =>
                typeof f.name === "string" &&
                /^data:[^,]*;base64,[a-z0-9+/=]+$/i.test(f.data),
            ))),
    )
  )
    throw Error("Invalid atlas archive");
  const rows = a.journal.filter((r) => !journal.some((l) => l.id === r.id));
  if (
    rows.length &&
    confirm(
      "Merge " +
        rows.length +
        " saved changes into this " +
        (user ? "synced account" : "browser") +
        "? Only restore a trusted backup.",
    )
  )
    await commit(rows);
}
