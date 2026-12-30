import "./style.css";
import { home } from "./home.js";
import {
  createIcons,
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Plus,
  Check,
  BookOpen,
  PenLine,
  NotebookPen,
  Search,
  Mic,
  Paperclip,
  X,
  Settings,
  Cloud,
  CloudOff,
  Menu,
  Trash2,
  Users,
  ArrowLeft,
  Save,
  Download,
  Pencil,
  ChevronRight,
  Shuffle,
} from "lucide";
const icons = {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Plus,
  Check,
  BookOpen,
  PenLine,
  NotebookPen,
  Search,
  Mic,
  Paperclip,
  X,
  Settings,
  Cloud,
  CloudOff,
  Menu,
  Trash2,
  Users,
  ArrowLeft,
  Save,
  Download,
  Pencil,
  ChevronRight,
  Shuffle,
};
export const paint = () => createIcons({ icons });
const app = document.querySelector("#app");
document.querySelector(".skip").onclick = (event) => {
  event.preventDefault();
  const main = document.getElementById("content");
  if (main) {
    main.tabIndex = -1;
    main.focus();
    main.scrollIntoView();
  }
};
let study;
async function route() {
  const [page, id] = location.hash.slice(1).split("/");
  if (
    ["", "home", "vision", "people", "institution", "content"].includes(page)
  ) {
    if (!document.querySelector(".hero")) {
      app.innerHTML = home();
      paint();
    }
    document.title = "Ūkki · A home for uncommon ideas";
    if (!page || page === "home") scrollTo(0, 0);
    else document.getElementById(page)?.scrollIntoView();
  } else {
    if (!window.isSecureContext) {
      app.innerHTML =
        '<main class="wrap" id="content"><h1>Open the secure atlas</h1><p>Use HTTPS to keep your study record in one browser location.</p><a class="source" href="https://ookki.sankalp.life/#study">Open the atlas securely</a></main>';
      return;
    }
    study ??= await import("./study.js");
    try {
      await study.draw(page, id);
    } catch (error) {
      console.error(error);
      app.innerHTML =
        '<main class="wrap" id="content"><h1>Study atlas unavailable</h1><p>Check that this browser allows site storage, then reload the page.</p><a class="source" href="#home">Return to the vision</a></main>';
    }
  }
}
addEventListener("hashchange", route);
route();
