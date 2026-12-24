const GITHUB_USERNAME = "TazGee";
const USE_LIVE_GITHUB_DATA = true;

const HERO_STATUS_MESSAGES = [
  "building things for the web",
  "open to new opportunities",
  "learning something new daily",
];

const SKILLS = [
  {
    category: "languages",
    items: ["Assembly", "C", "C++", "C#", "HTML/CSS", "JavaScript", "TypeScript"],
  },
  {
    category: "frontend",
    items: ["WPF", "React", "HTML5", "CSS3", "Tailwind"],
  },
  {
    category: "backend",
    items: [".NET", "Entity Framework", "Node.js", "Express", "MySQL", "MariaDB", "Redis", "REST APIs"],
  },
  {
    category: "tools",
    items: ["Visual Studio (Code)", "Git", "Docker", "Linux", "GitHub Actions", "Figma", "Unity"],
  },
];

// Fallback lista projekata — koristi se dok se ne učitaju live podaci sa GitHub-a,
// ili ako fetch iz nekog razloga ne uspe (npr. GitHub API limit).
const PROJECTS = [
  {
    name: "MQTTProject",
    description:
      "Backend RestAPI projekat koji sluzi za komunikaciju putem MQTT protokola. U sebi sadrzi potpuno funkcionalan backend sa podesivim simulatorom koji salje poruke. Za features listu i instrukcije pogledati README.md fajl.",
    language: "C#",
    stars: 1,
  },
  { name: "PRMISProjekat", description: "Repozitorijum za kontrolu verzije projekta iz PRMIS", language: "C#", stars: 1 },
  { name: "AUSProjekat-PR68-2023", description: "", language: "C#", stars: 1 },
  { name: "VirtuelizacijaProjekat", description: "Projekat iz predmeta virtuelizacija procesa", language: "C#", stars: 1 },
  {
    name: "Simulator-infrastrukturnog-sistema-PR68-2023",
    description: "Projekat iz predmeta inženjerstvo upotrebljivosti u infrastrukturnim sistemima",
    language: "C#",
    stars: 1,
  },
  {
    name: "PulseGrid",
    description: "Distribuirana web aplikacija za organizaciju turnira (React, TypeScript, SQL, Docker)",
    language: "TypeScript",
    stars: 1,
  },
].map((p) => ({ ...p, url: `https://github.com/${GITHUB_USERNAME}/${p.name}` }));

// Boje tačkice pored imena jezika na kartici projekta
const LANGUAGE_COLORS = {
  JavaScript: "#e0af68",
  TypeScript: "#7aa2f7",
  C: "#7dcfff",
  "C++": "#f7768e",
  "C#": "#bb9af7",
  Assembly: "#8a90a3",
  HTML: "#e0af68",
  CSS: "#7dcfff",
  default: "#8a90a3",
};

const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pravi element; tekst uvek ide kroz textContent, pa podaci sa API-ja ne mogu da ubace HTML
function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

$("year").textContent = new Date().getFullYear();

/* ---------- Pojavljivanje pri skrolovanju ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      entry.target.dispatchEvent(new Event("reveal"));
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px" }
);

function reveal(node, delay = 0) {
  node.classList.add("reveal");
  node.style.setProperty("--d", `${delay}ms`);
  revealObserver.observe(node);
}
document.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));

/* ---------- Navigacija: explorer i tabovi prate otvoreni "fajl" ---------- */
const navs = [...document.querySelectorAll(".tree, .tabs")];
const sections = [...document.querySelectorAll("main > section")];
let activeId = "";

function moveMarker(nav) {
  const link = nav.querySelector(".is-active");
  if (!link) return;
  const marker = nav.querySelector(".marker");
  marker.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`;
  marker.style.width = `${link.offsetWidth}px`;
  marker.style.height = `${link.offsetHeight}px`;
}

function setActive(id) {
  if (id === activeId) return;
  activeId = id;
  navs.forEach((nav) => {
    nav.querySelectorAll("a").forEach((link) => {
      const active = link.hash === `#${id}`;
      link.classList.toggle("is-active", active);
      if (!active) return link.removeAttribute("aria-current");
      link.setAttribute("aria-current", "true");
      document.querySelectorAll(".active-file").forEach((node) => (node.textContent = link.dataset.file));
      // Na telefonu se traka sa tabovima sama pomera do aktivnog taba
      nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: reducedMotion ? "auto" : "smooth" });
    });
    moveMarker(nav);
  });
}

function updateNav() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("progress").style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  let current = sections[0];
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top < innerHeight * 0.4) current = section;
  });
  if (max > 0 && scrollY >= max - 2) current = sections.at(-1);
  setActive(current.id);
}
let navQueued = false;
function queueNavUpdate() {
  if (navQueued) return;
  navQueued = true;
  requestAnimationFrame(() => {
    navQueued = false;
    updateNav();
  });
}
addEventListener("scroll", queueNavUpdate, { passive: true });
addEventListener("resize", () => {
  queueNavUpdate();
  navs.forEach(moveMarker);
});
document.fonts?.ready.then(() => navs.forEach(moveMarker));
updateNav();

/* ---------- Brojevi linija ---------- */
const LINE_HEIGHT = 28; // isto kao .gutter span u style.css
const gutterObserver = new ResizeObserver((entries) => {
  entries.forEach(({ target }) => {
    const count = Math.floor(target.clientHeight / LINE_HEIGHT);
    while (target.childElementCount > count) target.lastElementChild.remove();
    while (target.childElementCount < count) target.append(el("span", "", String(target.childElementCount + 1)));
  });
});
document.querySelectorAll(".gutter").forEach((gutter) => gutterObserver.observe(gutter));

// Broj linije pored kursora se osvetli i upiše u statusnu traku
let currentLine = null;
document.querySelector("main").addEventListener("pointermove", (e) => {
  const gutter = e.target.closest(".section")?.querySelector(".gutter");
  const line = gutter?.children[Math.floor((e.clientY - gutter.getBoundingClientRect().top) / LINE_HEIGHT)];
  if (!line || line === currentLine) return;
  currentLine?.classList.remove("is-current");
  line.classList.add("is-current");
  $("status-line").textContent = line.textContent;
  currentLine = line;
});

/* ---------- Kucanje statusa u hero sekciji ---------- */
function typeLoop(node, messages, { typeSpeed = 55, deleteSpeed = 28, pause = 2200 } = {}) {
  let msgIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function tick() {
    const current = messages[msgIndex];
    charIndex += deleting ? -1 : 1;
    node.textContent = `"${current.slice(0, charIndex)}"`;

    let wait = deleting ? deleteSpeed : typeSpeed;
    if (!deleting && charIndex === current.length) {
      deleting = true;
      wait = pause;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      msgIndex = (msgIndex + 1) % messages.length;
    }
    setTimeout(tick, wait);
  }
  node.textContent = '""';
  setTimeout(tick, 1400);
}
if (!reducedMotion) typeLoop($("hero-typed"), HERO_STATUS_MESSAGES);

/* ---------- Polje tačkica iza hero sekcije ---------- */
function dotField(canvas) {
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const GAP = 30;
  const REACH = 190;
  const pointer = { x: -999, y: -999, tx: -999, ty: -999 };
  let width = 0;
  let height = 0;
  let frame = 0;

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    pointer.x += (pointer.tx - pointer.x) * 0.12;
    pointer.y += (pointer.ty - pointer.y) * 0.12;
    const t = time / 1000;
    ctx.fillStyle = "#7aa2f7";
    for (let y = GAP / 2; y < height; y += GAP) {
      for (let x = GAP / 2; x < width; x += GAP) {
        const wave = (Math.sin(x * 0.007 + y * 0.005 - t * 0.7) + Math.sin(x * 0.003 - y * 0.009 + t * 0.4)) / 2;
        const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / REACH);
        ctx.globalAlpha = 0.1 + Math.max(0, wave) * 0.28 + near * 0.55;
        const r = 1 + Math.max(0, wave) * 0.5 + near * 1.1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  function loop(time) {
    draw(time);
    frame = requestAnimationFrame(loop);
  }

  new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }).observe(canvas);

  if (reducedMotion) return;

  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - box.left;
    pointer.ty = e.clientY - box.top;
    if (pointer.x < -900) Object.assign(pointer, { x: pointer.tx, y: pointer.ty });
  });
  hero.addEventListener("pointerleave", () => {
    Object.assign(pointer, { x: -999, y: -999, tx: -999, ty: -999 });
  });
  // Crta samo dok je hero na ekranu
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  }).observe(hero);
}
dotField($("hero-field"));

/* ---------- Tehnologije ---------- */
SKILLS.forEach((group) => {
  const list = el("ul", "tag-list", ...group.items.map((item) => el("li", "tag", item)));
  const row = el("div", "skills-group", el("h3", "skills-group__title", `"${group.category}"`), list);
  $("skills-groups").append(row);
  reveal(row);
});

/* ---------- Projekti ---------- */
const ARROW =
  '<svg class="project-card__arrow" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M4 14 14 4M6 4h8v8"/></svg>';

function renderProjects(projects) {
  const grid = $("project-grid");
  const cards = projects.map((project) => {
    const dot = el("i", "lang-dot");
    dot.style.background = LANGUAGE_COLORS[project.language] || LANGUAGE_COLORS.default;

    const card = el("a", "project-card", el("h3", "project-card__name", project.name));
    card.href = project.url;
    card.target = "_blank";
    card.rel = "noopener";
    card.insertAdjacentHTML("beforeend", ARROW);
    if (project.description) card.append(el("p", "project-card__desc", project.description));
    card.append(
      el("div", "project-card__foot", el("span", "", dot, project.language || "—"), el("span", "", `★ ${project.stars ?? 0}`))
    );
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - box.left}px`);
      card.style.setProperty("--y", `${e.clientY - box.top}px`);
    });
    return card;
  });
  grid.replaceChildren(...cards);
  cards.forEach((card, i) => reveal(card, (i % 2) * 90));
}

/* ---------- GitHub ---------- */
async function getJson(path) {
  const res = await fetch(`https://api.github.com/${path}`);
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${path}`);
  return res.json();
}

function countUp(node, target) {
  if (reducedMotion || !Number.isFinite(target)) return;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / 1100, 1);
    node.textContent = Math.round(target * (1 - (1 - p) ** 4));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderGitHubStats(user, repos) {
  const stats = [
    { label: "public repos", value: user.public_repos ?? repos.length },
    { label: "followers", value: user.followers ?? 0 },
    { label: "total stars", value: repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0) },
  ];
  $("github-stats").replaceChildren(
    ...stats.map((s, i) => {
      const value = el("dd", "", String(s.value));
      const item = el("div", "", el("dt", "", s.label), value);
      item.addEventListener("reveal", () => countUp(value, s.value), { once: true });
      reveal(item, i * 90);
      return item;
    })
  );
}

async function renderCommitList(events) {
  const pushes = events.filter((e) => e.type === "PushEvent").slice(0, 5);
  if (!pushes.length) {
    $("commit-list").replaceChildren(el("li", "commit-list__empty", "Nema skorašnjih public commit-ova."));
    return;
  }
  const rows = await Promise.all(
    pushes.map(async ({ repo, payload, created_at }) => {
      // GitHub više ne šalje listu commit-ova u događaju, pa se poruka čita posebno
      const branch = (payload.ref || "").replace("refs/heads/", "");
      let message = payload.commits?.at(-1)?.message;
      if (!message) {
        message = await getJson(`repos/${repo.name}/commits/${payload.head}`)
          .then((c) => c.commit.message)
          .catch(() => `push na ${branch}`);
      }
      const date = new Date(created_at).toLocaleDateString("sr-Latn-RS", { day: "2-digit", month: "short" });
      return el(
        "li",
        "",
        el("span", "commit-list__hash", (payload.head || "").slice(0, 7)),
        el("span", "commit-list__repo", repo.name.split("/")[1]),
        el("span", "commit-list__msg", message.split("\n")[0]),
        el("span", "commit-list__date", date)
      );
    })
  );
  $("commit-list").replaceChildren(...rows);
  rows.forEach((row, i) => reveal(row, i * 60));
}

async function loadGitHubData() {
  if (!USE_LIVE_GITHUB_DATA) return renderProjects(PROJECTS);

  const graph = $("contrib-graph");
  graph.addEventListener("load", () => (graph.hidden = false));
  graph.src = `https://ghchart.rshah.org/7aa2f7/${GITHUB_USERNAME}`;

  // Svaki deo se učitava nezavisno: ako jedan padne, ostali se i dalje prikazuju
  const user = getJson(`users/${GITHUB_USERNAME}`);
  const repos = getJson(`users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`);
  const events = getJson(`users/${GITHUB_USERNAME}/events/public?per_page=30`);

  repos
    .then((list) => {
      const top = list
        .filter((r) => !r.fork)
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 6)
        .map((r) => ({
          name: r.name,
          description: r.description,
          language: r.language,
          stars: r.stargazers_count,
          url: r.html_url,
        }));
      renderProjects(top.length ? top : PROJECTS);
    })
    .catch(() => renderProjects(PROJECTS));

  Promise.all([user, repos])
    .then(([u, r]) => renderGitHubStats(u, r))
    .catch((err) => console.warn("GitHub statistika nije učitana:", err));

  events.then(renderCommitList).catch((err) => {
    console.warn("GitHub aktivnost nije učitana:", err);
    $("commit-list").replaceChildren(el("li", "commit-list__empty", "GitHub podaci trenutno nisu dostupni."));
  });
}
loadGitHubData();

/* ---------- Kopiranje email adrese ---------- */
$("copy-mail").addEventListener("click", async (e) => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText($("mail").textContent);
    button.textContent = "Kopirano";
  } catch {
    button.textContent = "Kopiranje nije uspelo";
  }
  setTimeout(() => (button.textContent = "Kopiraj email"), 1800);
});
