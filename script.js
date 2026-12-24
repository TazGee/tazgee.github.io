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
document.querySelectorAll(".reveal").forEach((node) => reveal(node));

/* ---------- Navigacija ---------- */
const topbar = document.querySelector(".topbar");
const menuToggle = $("menu-toggle");
const navLinks = [...document.querySelectorAll(".nav a")];
const navMarker = $("nav-marker");

function setMenu(open) {
  topbar.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Zatvori navigaciju" : "Otvori navigaciju");
}
menuToggle.addEventListener("click", () => setMenu(!topbar.classList.contains("is-open")));
navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && topbar.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

function updateNav() {
  const max = document.documentElement.scrollHeight - innerHeight;
  topbar.classList.toggle("is-scrolled", scrollY > 8);
  $("progress").style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;

  let active = null;
  navLinks.forEach((link) => {
    const top = document.querySelector(link.hash).getBoundingClientRect().top;
    if (top < innerHeight * 0.4) active = link;
  });
  if (max > 0 && scrollY >= max - 2) active = navLinks.at(-1);

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link === active);
    if (link === active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  navMarker.style.opacity = active ? 1 : 0;
  if (active) navMarker.style.transform = `translateX(${active.offsetLeft}px) scaleX(${active.offsetWidth})`;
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
addEventListener("resize", queueNavUpdate);
document.fonts?.ready.then(updateNav);
updateNav();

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
  const row = el("div", "skills-group", el("h3", "skills-group__title", group.category), list);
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
    await navigator.clipboard.writeText(document.querySelector(".contact__mail").textContent);
    button.textContent = "Kopirano";
  } catch {
    button.textContent = "Kopiranje nije uspelo";
  }
  setTimeout(() => (button.textContent = "Kopiraj email"), 1800);
});
