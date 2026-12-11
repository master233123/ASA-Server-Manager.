// Datos reales desde la API pública de GitHub: última versión, descargas e instalador.
// Se prueba primero el nombre sin punto (si el repo se renombra) y luego el actual.
const REPOS = ["master233123/ASA-Server-Manager", "master233123/ASA-Server-Manager."];

const $ = (id) => document.getElementById(id);

async function fetchReleases() {
  for (const repo of REPOS) {
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=6`, { headers: { Accept: "application/vnd.github+json" } });
      if (res.ok) return { repo, releases: (await res.json()).filter((r) => !r.draft && !r.prerelease) };
    } catch (_) { /* siguiente */ }
  }
  return { repo: REPOS[0], releases: [] };
}

function formatBytes(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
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
  const { repo, releases } = await fetchReleases();
  const latest = releases[0];
  const list = $("releaseList");

  if (!latest) {
    $("latestVersion").textContent = "Próximamente";
    $("downloadCount").textContent = "—";
    $("installerSize").textContent = "—";
    list.innerHTML = '<p class="muted">Aún no hay versiones publicadas.</p>';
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
  $("downloadCount").textContent = downloads.toLocaleString("es-ES");

  list.innerHTML = "";
  releases.forEach((release, index) => {
    const card = document.createElement("article");
    card.className = "release";
    const notes = renderNotes(release.body);
    card.innerHTML = `
      <header>
        <h3>${release.tag_name.replace(/[<>&"]/g, "")}</h3>
        <time datetime="${release.published_at}">${formatDate(release.published_at)}</time>
        ${index === 0 ? '<span class="latest">Última</span>' : ""}
      </header>
      ${index === 0 ? `<div class="release-body">${notes}</div>` : `<details><summary>Ver notas</summary><div class="release-body">${notes}</div></details>`}`;
    list.appendChild(card);
  });
  const more = document.createElement("p");
  more.innerHTML = `<a href="https://github.com/${repo}/releases" target="_blank" rel="noopener">Todas las versiones en GitHub</a>`;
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

init();
