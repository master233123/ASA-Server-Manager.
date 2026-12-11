// Web bilingue (es/en). El HTML trae el texto en espanol; EN sale de este diccionario.
const EN = {
  title: "ASA Server Manager · ARK: Survival Ascended server manager",
  metaDesc: "Install, configure, restart and back up your ARK: Survival Ascended dedicated servers from one Windows desktop app.",
  navLabel: "Sections",
  navFeatures: "Features",
  navShots: "Screenshots",
  navInstall: "Install",
  navNews: "What's new",
  joinDiscord: "Join the Discord",
  heroTitle: "Your ARK servers, in order.",
  heroLead: "Install, configure, restart and back up your ARK: Survival Ascended dedicated servers from one Windows desktop app. No hand-editing INI files.",
  download: "Download for Windows",
  communityDiscord: "Community Discord",
  latestVersion: "Latest version",
  downloads: "Downloads",
  installer: "Installer",
  logoAlt: "ASA Server Manager logo: an A made of stacked servers",
  shotBand: "App preview",
  configAlt: "Server configuration screen in ASA Server Manager",
  featTitle: "Everything an ASA server needs",
  featLead: "Built for admins running one or several maps on their own PC or a Windows dedicated box.",
  f1t: "Configuration without breaking your INI files",
  f1d: "Imports your GameUserSettings.ini and Game.ini as they are. It detects known settings, keeps mod and plugin keys, and only rewrites the lines you changed. It respects the file layout and read-only mode, and keeps a copy before every write.",
  f2t: "Scheduled restarts",
  f2d: "Restart times per day, in-game warnings before shutdown, update before start and automatic PvE/PvP switching.",
  f3t: "Automatic backups",
  f3d: "Backups on an interval or at a fixed time, before every restart, with restore from the app.",
  f4t: "Install and update",
  f4d: "Downloads the server with SteamCMD and checks for a new build before starting.",
  f5t: "Clusters",
  f5d: "Several maps with the same cluster ID, a shared folder and upload/download locks.",
  f6t: "Discord",
  f6d: "Start, stop, restart and backup notices by webhook or bot, in-game chat and online players.",
  f7t: "RCON and diagnostics",
  f7d: "RCON console, port checks, one-click firewall rules and log reading even for logs hundreds of MB in size.",
  f8t: "Custom settings",
  f8d: "Any INI key without its own control, with repeated keys and a note per row, written to the right section.",
  f9t: "Updates itself",
  f9d: "Tells you when a new version is out and installs it with a verified signature. Your servers keep running meanwhile.",
  shotsLead: "Sample data. The app uses each server's map art as its background.",
  shotPanel: "Dashboard",
  shotOps: "Operation",
  shotBackups: "Backups",
  altOverview: "Main dashboard with server status",
  altOps: "Operation: scheduled restarts and players",
  altBackups: "Automatic backups and restore",
  altDiscord: "Discord integration",
  installLead: "Windows 10 or 11, 64-bit. No administrator rights needed.",
  step1: "<strong>Download the installer.</strong> Click “Download for Windows”: it is always the latest version published on GitHub.",
  step2: "<strong>Run it.</strong> If Windows SmartScreen warns you, click “More info” and then “Run anyway”. The installer is not signed with a paid certificate.",
  step3: "<strong>Add your server.</strong> Pick the folder of a server you already have to import its configuration, or let the app download it with SteamCMD.",
  step4: "<strong>Done.</strong> From then on the app tells you about every update.",
  installNote: "Coming from version 0.3 (Electron)? Opening 0.4 or later migrates your profiles and servers automatically. The original data is not modified.",
  newsLead: "Release notes for the latest versions, straight from GitHub.",
  loading: "Loading versions…",
  ctaTitle: "Questions, ideas or a bug?",
  ctaLead: "On the Discord we answer questions, collect suggestions and announce every release.",
  enterDiscord: "Join the Discord",
  linksLabel: "Links",
  allVersions: "All versions",
  reportBug: "Report a bug",
  legal: "Independent project, not affiliated with Studio Wildcard or Snail Games. ARK: Survival Ascended is a trademark of its respective owners.",
  close: "Close",
};

// Textos que genera el script, en los dos idiomas.
const UI = {
  es: { seeGithub: "Ver en GitHub", soon: "Próximamente", latest: "Última", seeNotes: "Ver notas", allOnGithub: "Todas las versiones en GitHub", noReleases: "Aún no hay versiones publicadas.", apiError: (url) => `No se pudieron cargar las notas desde la API de GitHub. Puedes consultarlas en <a href="${url}" target="_blank" rel="noopener">GitHub Releases</a>.`, locale: "es-ES" },
  en: { seeGithub: "See on GitHub", soon: "Coming soon", latest: "Latest", seeNotes: "Show notes", allOnGithub: "All versions on GitHub", noReleases: "No versions published yet.", apiError: (url) => `Release notes could not be loaded from the GitHub API. You can read them on <a href="${url}" target="_blank" rel="noopener">GitHub Releases</a>.`, locale: "en-GB" },
};

const ES = {};
let lang = "es";
let lastData = null;

function detectLang() {
  try {
    const saved = localStorage.getItem("asm-lang");
    if (saved === "es" || saved === "en") return saved;
  } catch (_) {}
  return /^es\b/i.test(navigator.language || "") ? "es" : "en";
}

function applyLang(next) {
  lang = next;
  document.documentElement.lang = next;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (!(key in ES)) ES[key] = el.innerHTML;
    el.innerHTML = next === "en" && EN[key] ? EN[key] : ES[key];
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const [attr, key] = el.dataset.i18nAttr.split(":");
    const store = `${key}@${attr}`;
    if (!(store in ES)) ES[store] = el.getAttribute(attr) || "";
    el.setAttribute(attr, next === "en" && EN[key] ? EN[key] : ES[store]);
  });
  document.querySelectorAll(".lang-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === next)));
  try { localStorage.setItem("asm-lang", next); } catch (_) {}
  if (lastData) renderReleases(lastData);
}

// Datos reales desde la API pública de GitHub: última versión, descargas e instalador.
// Prioriza el nombre que coincida con la URL actual para evitar 404 en consola, con respaldo al otro.
const REPOS = location.pathname.includes("/ASA-Server-Manager./")
  ? ["master233123/ASA-Server-Manager.", "master233123/ASA-Server-Manager"]
  : ["master233123/ASA-Server-Manager", "master233123/ASA-Server-Manager."];

const $ = (id) => document.getElementById(id);

function applyRepoLinks(repo) {
  if ($("footerReleasesLink")) $("footerReleasesLink").href = `https://github.com/${repo}/releases`;
  if ($("footerIssuesLink")) $("footerIssuesLink").href = `https://github.com/${repo}/issues`;
}

async function fetchReleases() {
  let hadError = false;
  for (const repo of REPOS) {
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=20`, { headers: { Accept: "application/vnd.github+json" } });
      if (res.ok) return { repo, releases: (await res.json()).filter((r) => !r.draft && !r.prerelease), hadError: false };
      if (res.status !== 404) hadError = true;
    } catch (_) { hadError = true; }
  }
  return { repo: REPOS[0], releases: [], hadError };
}

function formatBytes(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(UI[lang].locale, { day: "numeric", month: "long", year: "numeric" });
}

// Notas bilingues: bloques "## English" y "## Español". Si no hay bloques, se muestran enteras.
function notesFor(markdown, want) {
  const text = String(markdown || "");
  const parts = text.split(/^##\s+(English|Español|Espanol)\s*$/im);
  if (parts.length < 3) return text;
  for (let i = 1; i < parts.length; i += 2) {
    const isEn = /^english$/i.test(parts[i]);
    if ((want === "en") === isEn) return parts[i + 1].trim();
  }
  return text;
}

// Markdown mínimo de las notas: listas, negrita y código. Todo se escapa antes.
function renderNotes(markdown) {
  const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const inline = (s) => escape(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = [];
  let list = false;
  for (const raw of String(markdown || "").split(/\r?\n/)) {
    const line = raw.trim();
    const item = line.match(/^[-*]\s+(.*)/);
    if (item) {
      if (!list) { out.push("<ul>"); list = true; }
      out.push(`<li>${inline(item[1])}</li>`);
      continue;
    }
    if (list) { out.push("</ul>"); list = false; }
    if (!line) continue;
    const heading = line.match(/^#{1,6}\s+(.*)/);
    out.push(heading ? `<p><strong>${inline(heading[1])}</strong></p>` : `<p>${inline(line)}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("");
}

function installerOf(release) {
  return (release.assets || []).find((a) => /setup.*\.exe$|\.exe$/i.test(a.name) && !/\.sig$/i.test(a.name));
}

async function init() {
  applyLang(detectLang());
  const data = await fetchReleases();
  applyRepoLinks(data.repo);
  lastData = data;
  renderReleases(data);
}

function renderReleases({ repo, releases, hadError }) {
  const t = UI[lang];
  const latest = releases[0];
  const list = $("releaseList");

  if (!latest) {
    $("downloadButton").href = `https://github.com/${repo}/releases/latest`;
    $("latestVersion").textContent = hadError ? t.seeGithub : t.soon;
    $("downloadCount").textContent = "—";
    $("installerSize").textContent = "—";
    list.innerHTML = hadError
      ? `<p class="muted">${t.apiError(`https://github.com/${repo}/releases`)}</p>`
      : `<p class="muted">${t.noReleases}</p>`;
    return;
  }

  const installer = installerOf(latest);
  if (installer) {
    $("downloadButton").href = installer.browser_download_url;
    $("installerSize").textContent = formatBytes(installer.size);
  } else {
    $("downloadButton").href = latest.html_url;
    $("installerSize").textContent = "—";
  }
  $("latestVersion").textContent = latest.tag_name.replace(/^v/i, "");
  const downloads = releases.reduce((sum, r) => sum + (r.assets || []).filter((a) => /\.exe$/i.test(a.name)).reduce((s, a) => s + a.download_count, 0), 0);
  $("downloadCount").textContent = downloads.toLocaleString(t.locale);

  list.innerHTML = "";
  releases.forEach((release, index) => {
    const card = document.createElement("article");
    card.className = "release";
    const notes = renderNotes(notesFor(release.body, lang));
    card.innerHTML = `
      <header>
        <h3>${release.tag_name.replace(/[<>&"]/g, "")}</h3>
        <time datetime="${release.published_at}">${formatDate(release.published_at)}</time>
        ${index === 0 ? `<span class="latest">${t.latest}</span>` : ""}
      </header>
      ${index === 0 ? `<div class="release-body">${notes}</div>` : `<details><summary>${t.seeNotes}</summary><div class="release-body">${notes}</div></details>`}`;
    list.appendChild(card);
  });
  const more = document.createElement("p");
  more.innerHTML = `<a href="https://github.com/${repo}/releases" target="_blank" rel="noopener">${t.allOnGithub}</a>`;
  list.appendChild(more);
}

// Visor de capturas
const viewer = $("viewer");
document.querySelectorAll(".shot").forEach((shot) => {
  shot.addEventListener("click", () => {
    $("viewerImage").src = shot.dataset.full;
    $("viewerImage").alt = shot.querySelector("img").alt;
    viewer.showModal();
  });
});
$("viewerClose").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
document.querySelectorAll(".lang-switch button").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));

init();
