const people = [
  [
    "Jamsetji Tata",
    "The first mill",
    "Where would you build if you could choose the map again?",
    "Jamsetji looked beyond Bombay to the cotton country around Nagpur. His search for a mill site asks us to begin with water, power, workers and markets.",
    "The Road to Nagpur",
    "https://www.tata.com/newsroom/heritage/jamsetji-empress-mills-nagpur",
    1,
  ],
  [
    "Homi J. Bhabha",
    "The laboratory",
    "What does a scientist need before the first discovery?",
    "At the inauguration of TIFR, Bhabha thanked the people who had taken administrative work off his shoulders. The freedom to investigate has a practical cost. Who will carry it?",
    "Inaugural address, pp. 61–66",
    "https://www.hri.res.in/~libweb/bhabha/Homi_Jehangir_Bhabha_on_Indian_Science_and_the_Atomic_Energy_Programme_A_Selection.pdf#page=61",
    0,
  ],
  [
    "J. R. D. Tata",
    "The patron",
    "When is an introduction more valuable than a cheque?",
    "When Bhabha needed a home for research, J. R. D. Tata encouraged him to write to the Dorabji Tata Trust and backed the proposal. A good patron can put an idea in front of the right people.",
    "The founding of TIFR",
    "https://www.tata.com/newsroom/heritage/tata-institute-of-fundamental-research-75th",
    12,
  ],
  [
    "G. D. Naidu",
    "The workshop",
    "What could a repair shop become?",
    "Follow Naidu from running buses in Coimbatore to making parts. A repeated repair can reveal a skill worth teaching and a product worth making locally.",
    "G. D. Museums",
    "https://gdmuseums.com/about-us/",
    13,
  ],
  [
    "Nikola Tesla",
    "The invention",
    "What must change around an invention for it to matter?",
    "Start with the rotating magnetic field. Then follow the induction motor into a workshop and ask what else a factory needs to put it to use.",
    "National Inventors Hall of Fame",
    "https://www.invent.org/inductees/nikola-tesla",
    14,
  ],
  [
    "Richard Feynman",
    "The explanation",
    "Can I explain it from a blank page?",
    "Pick one of Feynman’s physics lectures. Close the book, draw the experiment and predict its outcome. The first gap in the explanation is a place to start again.",
    "The Feynman Lectures",
    "https://www.feynmanlectures.caltech.edu/",
    15,
  ],
  [
    "Subramania Bharati",
    "The poet · Bharatiyar",
    "Whose freedom are we imagining?",
    "Bharatiyar brought the idea of freedom into Tamil verse and song. His place here is a reminder that the future must also be imaginable to the people who will live in it.",
    "On Bharatiyar and his songs",
    "https://www.pib.gov.in/newsite/printrelease.aspx?lang=2&reg=48&relid=148927",
    16,
  ],
];
export { people };
function bloom() {
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const turns = (n, angle, shape) =>
    repeat(
      n,
      (i) => `<g transform="rotate(${angle + (i * 360) / n})">${shape}</g>`,
    );
  const circle = (r, c, w = 0.7, dash = "") =>
    `<circle r="${r}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || "none"}"/>`;
  const fan = (r, b, c, n, root, bend) =>
    repeat(n, (i) => {
      let t = i / (n - 1),
        x = b * (1 - t),
        h = r - (r - root) * t * 0.43;
      return `<path stroke="${c}" stroke-width="${i === 0 ? 1.45 : 0.76}" d="M0 -${root} C-${x * 1.32} -${r * 0.41} -${x * bend} -${h * 0.75} 0 -${h} C${x * bend} -${h * 0.75} ${x * 1.32} -${r * 0.41} 0 -${root}Z"/>`;
    });
  const a = "#a63a18",
    b = "#1b534c",
    g = "#c48637";
  return `<svg class="bloom" aria-hidden="true" viewBox="-305 -305 610 610" fill="none">
 <defs><radialGradient id="fade"><stop stop-color="#ffb736" stop-opacity=".32"/><stop offset="1" stop-color="#f7c463" stop-opacity="0"/></radialGradient></defs>
 <circle r="250" fill="url(#fade)"/>
 ${circle(276, g, 0.6, "1 4")}${circle(257, g, 0.55)}${circle(224, g, 0.5, "3 5")}
 ${turns(8, 0, '<path d="M0 -297V-48" stroke="#b3824b" stroke-width=".55"/><path d="M0 -302l4 9 -4 10 -4 -10Z" fill="#ae451e"/><circle cy="-258" r="5" fill="#faf7ee" stroke="#b85927"/>')}
 ${turns(8, 22.5, '<circle cy="-258" r="3" fill="#af7a39"/><path d="M0 -252L-94 -92H94Z" stroke="#ba884e" stroke-width=".65"/>')}
 ${turns(8, 0, '<rect x="-158" y="-158" width="316" height="316" stroke="#ac8d57" stroke-width=".5"/>')}
 ${turns(8, 22.5, fan(246, 62, g, 16, 56, 1.55))}
 ${turns(8, 0, fan(240, 79, a, 27, 28, 1.39))}
 ${circle(147, a, 0.6)}${circle(138, b, 0.8, "1 4")}
 ${turns(8, 22.5, fan(166, 49, b, 17, 20, 1.7))}
 ${turns(16, 0, fan(101, 23, a, 8, 17, 1.35))}
 <circle r="44" fill="#fbebcb" stroke="#a63a18"/>${circle(39, a, 1.4, "1 3")}
 ${turns(12, 0, '<path d="M0 -35Q-14 -18 0 -9Q14 -18 0 -35" fill="#b5421d"/>')}
 <circle r="10" fill="#c46b20"/><circle r="5" fill="#fbeccc"/></svg>`;
}
export const brand =
  '<a href="#home" class="brand" aria-label="Ūkki home"><img src="./mark.svg" alt="">Ūkki <span lang="ta">ஊக்கி</span></a>';
export function home() {
  return `<header class="public wrap">${brand}<nav><a href="#vision">Vision</a><a href="#institution">Institution</a><a href="#people">People</a></nav><a class="btn" href="#study">Study atlas <i data-lucide="arrow-up-right"></i></a></header>
<main id="content"><section class="hero wrap" id="home"><div><small><b class="line"></b>Rooted in Bharat</small>
<h1>A home for<br><em>uncommon ideas.</em></h1>
<p>Ūkki is an institution in the making. We want to give curious people the time, tools and funding to turn daring ideas into a better life for all.</p>
<a class="outline" href="#vision"><i data-lucide="arrow-down"></i> Explore the vision</a></div>
<div class="art">${bloom()}</div></section>
<section class="wrap split" id="vision"><small>01 &nbsp; / &nbsp; The vision</small><div><h2>What would you do with the time you got back?</h2>
<p>Imagine a farmer whose harvest can wait an extra day for a fair price. A village with dependable water through summer. A workshop that can repair its own machines.</p>
<p>We want to make the essentials of life reliable enough that people have time for family, invention, meditation or simply rest. The freedom to choose matters as much as the hours saved.</p>
<p>Each idea has to answer two questions. Who gains that freedom? What happens to the soil, water and other life around them?</p>
</div></section>
<section id="institution"><div class="wrap split"><small>02 &nbsp; / &nbsp; The institution</small><div><h2>What should survive<br> a failed experiment?</h2>
<p>A tool someone else can use. A result that saves another team a year. A person who now knows how to build something difficult.</p>
<div class="steps">${[
    [
      "Find the overlooked idea",
      "Bring together people who live with a problem and people who see a different way to solve it. Start with a question they can test together.",
    ],
    [
      "Fund the smallest honest test",
      "Offer patient capital, a workshop and scientific help. Agree in advance on the result that would change our minds.",
    ],
    [
      "Build a life beyond the lab",
      "Help promising work become a self-sustaining enterprise, a cooperative or a public resource. Reinvest a share of the returns in new experiments.",
    ],
  ]
    .map(
      ([a, b], i) =>
        `<article><small>0${i + 1}</small><div><h3>${a}</h3><p>${b}</p></div></article>`,
    )
    .join("")}</div>
<p>Energy, intelligence and manufacturing are our starting tools. The work can come from any field.</p></div></div></section>
<section class="wrap split" id="people"><div><small>03 &nbsp; / &nbsp; Inspirations</small><p class="aside">Seven people.<br>Seven questions we keep coming back to.</p></div><div><h2>People we learn from.</h2>
${people.map(([name, type, q, body, label, link, id], i) => `<details ${i === 0 ? "open" : ""}><summary><span class="num">0${i + 1}</span> ${name} <i data-lucide="plus"></i></summary><div class="inspire"><small>${type}</small><h3>${q}</h3><p>${body}</p><div class="row"><a target="_blank" rel="noopener" href="${link}">${label} ↗</a><a href="#case/${id}">Study this question →</a></div></div></details>`).join("")}
</div></section>
<section class="wrap split end"><small>04 &nbsp; / &nbsp; The study atlas</small><div><h2>Begin with a decision.</h2><p>It’s 1944. Homi Bhabha is seeking support for a physics institute. Would you fund him? Record your answer, read his case and see what changes.</p><a class="btn" href="#study">Enter the atlas <i data-lucide="arrow-right"></i></a> <a class="outline" href="#fiction">Browse fiction <i data-lucide="book-open"></i></a></div></section></main>
<footer class="wrap row">${brand}<span>Enormous dream. Small experiments. Survival based on reality.</span><a href="#home">Back to top ↑</a></footer>`;
}
