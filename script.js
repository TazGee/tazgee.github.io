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
    items: [".NET", "Node.js", "Express", "MySQL", "REST APIs"],
  },
  {
    category: "tools",
    items: ["Visual Studio (Code)", "Git", "Docker", "Linux", "GitHub Actions", "Figma", "Unity"],
  },
];

// Fallback lista projekata — koristi se samo dok se ne učitaju live podaci sa GitHub-a,
// ili ako fetch iz nekog razloga ne uspe.
const PROJECTS = [];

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

document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.getElementById("sidebar");

menuToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".filetree__item").forEach((link) => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const sections = document.querySelectorAll(".section");
const fileLinks = document.querySelectorAll(".filetree__item");
const activeFileLabel = document.getElementById("active-file-label");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      fileLinks.forEach((link) => {
        const isMatch = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) activeFileLabel.textContent = link.dataset.file;
      });
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((section) => observer.observe(section));

function typeLoop(el, messages, { typeSpeed = 55, deleteSpeed = 30, pause = 1600 } = {}) {
  let msgIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function tick() {
    const current = messages[msgIndex];
    if (!deleting) {
      charIndex++;
      el.textContent = `"${current.slice(0, charIndex)}`;
      if (charIndex === current.length) {
        deleting = true;
        return setTimeout(tick, pause);
      }
    } else {
      charIndex--;
      el.textContent = `"${current.slice(0, charIndex)}`;
      if (charIndex === 0) {
        deleting = false;
        msgIndex = (msgIndex + 1) % messages.length;
      }
    }
    setTimeout(tick, deleting ? deleteSpeed : typeSpeed);
  }
  tick();
}

const heroTyped = document.getElementById("hero-typed");
if (heroTyped) typeLoop(heroTyped, HERO_STATUS_MESSAGES);

const skillsContainer = document.getElementById("skills-groups");
SKILLS.forEach((group) => {
  const wrapper = document.createElement("div");
  wrapper.className = "skills-group";

  const title = document.createElement("h3");
  title.className = "skills-group__title";
  title.dataset.key = group.category;
  wrapper.appendChild(title);

  const list = document.createElement("ul");
  list.className = "tag-list";
  group.items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "tag";
    li.textContent = item;
    list.appendChild(li);
  });
  wrapper.appendChild(list);
  skillsContainer.appendChild(wrapper);
});

function renderProjects(projects) {
  const grid = document.getElementById("project-grid");
  grid.innerHTML = "";
  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const color = LANGUAGE_COLORS[project.language] || LANGUAGE_COLORS.default;

    card.innerHTML = `
      <div class="project-card__head">
        <span class="project-card__name">${project.name}</span>
        <span class="project-card__stars">★ ${project.stars ?? 0}</span>
      </div>
      <p class="project-card__desc">${project.description || "No description provided."}</p>
      <div class="project-card__foot">
        <span class="project-card__lang">
          <span class="lang-dot" style="background:${color}"></span>${project.language || "—"}
        </span>
        <a class="project-card__link" href="${project.url}" target="_blank" rel="noopener">View →</a>
      </div>
    `;
    grid.appendChild(card);
  });
}
renderProjects(PROJECTS);

async function loadGitHubData() {
  if (!USE_LIVE_GITHUB_DATA || GITHUB_USERNAME === "your-username") {
    document.getElementById("github-stats").innerHTML =
      `<p class="prose" style="margin:0">Podesi <code>GITHUB_USERNAME</code> u script.js da prikažeš live GitHub statistiku.</p>`;
    return;
  }

  const contribGraph = document.getElementById("contrib-graph");
  contribGraph.src = `https://ghchart.rshah.org/7aa2f7/${GITHUB_USERNAME}`;

  try {
    const userRes = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
    if (!userRes.ok) throw new Error("user fetch failed");
    const user = await userRes.json();

    const reposRes = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
    );
    const repos = reposRes.ok ? await reposRes.json() : [];

    renderGitHubStats(user, repos);

    const topRepos = [...repos]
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
    if (topRepos.length) renderProjects(topRepos);

    const eventsRes = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`
    );
    const events = eventsRes.ok ? await eventsRes.json() : [];
    renderCommitList(events);
  } catch (err) {
    console.warn("GitHub API fetch nije uspeo:", err);
    document.getElementById("github-stats").innerHTML =
      `<p class="prose" style="margin:0">GitHub podaci trenutno nisu dostupni.</p>`;
  }
}

function renderGitHubStats(user, repos) {
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const stats = [
    { label: "public repos", value: user.public_repos ?? repos.length },
    { label: "followers", value: user.followers ?? "—" },
    { label: "total stars", value: totalStars },
  ];

  const el = document.getElementById("github-stats");
  el.innerHTML = stats
    .map(
      (s) => `
      <div class="github-stats__item">
        <span class="github-stats__value">${s.value}</span>
        <span class="github-stats__label">${s.label}</span>
      </div>`
    )
    .join("");
}

function renderCommitList(events) {
  const list = document.getElementById("commit-list");
  const pushEvents = events.filter((e) => e.type === "PushEvent").slice(0, 8);

  if (!pushEvents.length) {
    list.innerHTML = `<li class="commit-list__msg">Nema skorašnjih public commit-ova.</li>`;
    return;
  }

  list.innerHTML = pushEvents
    .flatMap((event) =>
      event.payload.commits.slice(0, 1).map((commit) => {
        const date = new Date(event.created_at);
        const dateStr = date.toLocaleDateString("sr-Latn-RS", { day: "2-digit", month: "short" });
        const msg = commit.message.split("\n")[0];
        return `
        <li>
          <span class="commit-list__hash">${commit.sha.slice(0, 7)}</span>
          <span class="commit-list__repo">${event.repo.name.split("/")[1]}</span>
          <span class="commit-list__msg">${msg}</span>
          <span class="commit-list__date">${dateStr}</span>
        </li>`;
      })
    )
    .join("");
}

loadGitHubData();