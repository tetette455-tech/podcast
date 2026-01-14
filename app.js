const SITE = {
  name: "L'Observateur",
  tagline: "Le podcast d’actualité par et pour les lycéens",
  url: "https://podcast.nathan-o.craftserv.fr",
  posterUrl: "assets/affiche-800x1200.jpg"
};

const el = (sel) => document.querySelector(sel);

function escapeHTML(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function toast(msg) {
  const t = el("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

function fmtDate(iso) {
  try {
    const d = new Date(iso + "T00:00:00");
    return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(d);
  } catch {
    return iso;
  }
}

async function loadEpisodes() {
  const res = await fetch("episodes.json", { cache: "no-store" });
  if (!res.ok) throw new Error("episodes.json introuvable");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

function setActiveNav() {
  const hash = location.hash || "#/";
  document.querySelectorAll(".nav a[data-link]").forEach(a => {
    a.classList.toggle("active", a.getAttribute("href") === hash);
  });
}

function EpisodeCard(ep, { compact = false } = {}) {
  const cover = ep.coverUrl || "assets/cover-default.jpg";
  const tags = Array.isArray(ep.tags) ? ep.tags.slice(0, 3) : [];
  const tagText = tags.length ? `• ${tags.map(t => `#${t}`).join(" ")}` : "";

  return `
    <article class="episode" data-ep="${escapeHTML(ep.id || "")}">
      <img class="episode__cover" src="${escapeHTML(cover)}" alt="Cover épisode" />
      <div class="episode__body">
        <h3 class="episode__title">${escapeHTML(ep.title || "Sans titre")}</h3>
        <div class="episode__meta">
          <span>📅 ${escapeHTML(fmtDate(ep.date || ""))}</span>
          ${ep.duration ? `<span>⏱️ ${escapeHTML(ep.duration)}</span>` : ""}
          ${tagText ? `<span>${escapeHTML(tagText)}</span>` : ""}
        </div>
        ${compact ? "" : `<div class="episode__desc">${escapeHTML(ep.description || "")}</div>`}

        <div class="episode__actions">
          <button class="btn primary" data-play="${escapeHTML(ep.id || "")}">Écouter</button>
          <button class="btn" data-copy="${escapeHTML(ep.id || "")}">Partager</button>
        </div>

        <audio class="audio" controls preload="none" data-audio="${escapeHTML(ep.id || "")}" style="display:none">
          <source src="${escapeHTML(ep.audioUrl || "")}" type="audio/mpeg" />
          Ton navigateur ne supporte pas l’audio.
        </audio>
      </div>
    </article>
  `;
}

function HomeView(episodes = []) {
  const latest = episodes[0];

  return `
    <section class="grid">
      <div class="card">
        <div class="hero">
          <div class="badge"><i></i> Nouveau : du recul sur l’actu</div>
          <h1 class="h1">${escapeHTML(SITE.name)} 🎙️</h1>
          <p class="p">
            ${escapeHTML(SITE.tagline)}. On analyse, on débat, on explique.
            Simple, clair, et carré.
          </p>

          <div class="actions">
            <a class="btn primary" href="#/episodes">Voir les épisodes</a>
            <a class="btn gold" href="${SITE.url}" target="_blank" rel="noopener">Ouvrir le site</a>
            <button class="btn" id="copyLink">Copier le lien</button>
          </div>

          <div class="kpis">
            <div class="kpi">
              <div class="kpi__n">${episodes.length}</div>
              <div class="kpi__t">épisodes publiés</div>
            </div>
            <div class="kpi">
              <div class="kpi__n">100%</div>
              <div class="kpi__t">par des lycéens</div>
            </div>
            <div class="kpi">
              <div class="kpi__n">🇫🇷</div>
              <div class="kpi__t">identité & ton</div>
            </div>
          </div>
        </div>
      </div>

      <aside class="card">
        <div class="card__inner">
          <div class="section-title">Dernier épisode</div>
          ${
            latest ? EpisodeCard(latest, { compact: true }) :
            `<p class="p">Aucun épisode pour le moment. Ajoute-en dans <b>episodes.json</b> ✅</p>`
          }
        </div>
      </aside>
    </section>

    <!-- ✅ AFFICHE ICI -->
    <section class="card" style="margin-top:16px">
      <div class="card__inner">
        <div class="section-title">Affiche officielle</div>
        <div class="poster-wrap">
          <img class="poster" src="${escapeHTML(SITE.posterUrl)}" alt="Affiche du podcast L'Observateur">
        </div>
        <p class="p" style="text-align:center; margin-top:12px;">
          Disponible sur <b>${escapeHTML(SITE.url.replace("https://", ""))}</b>
        </p>
      </div>
    </section>

    <section class="card" style="margin-top:16px">
      <div class="card__inner">
        <div class="section-title">Le concept</div>
        <p class="p">
          On prend les sujets du moment (lycée, société, médias, culture…)
          et on les traite comme des observateurs : faits, contexte, discussion.
        </p>
      </div>
    </section>
  `;
}

function EpisodesView(episodes = []) {
  return `
    <section class="card">
      <div class="card__inner">
        <div class="section-title">Tous les épisodes</div>

        <input class="input" id="search" placeholder="Rechercher un épisode (ex: réseaux, lycée, actus...)" />

        <div class="list" id="episodeList" style="margin-top:12px">
          ${episodes.map(ep => EpisodeCard(ep)).join("")}
        </div>

        ${episodes.length ? "" : `<p class="p" style="margin-top:12px">Ajoute des épisodes dans <b>episodes.json</b>.</p>`}
      </div>
    </section>
  `;
}

function AboutView() {
  return `
    <section class="card">
      <div class="card__inner">
        <div class="section-title">À propos</div>
        <h2 style="margin:0 0 8px; font-size:22px;">C’est quoi ${escapeHTML(SITE.name)} ?</h2>
        <p class="p">
          Un podcast fait au lycée, avec une idée simple : parler de l’actualité avec du contexte,
          sans caricature, et avec du respect.
        </p>

        <div class="section-title" style="margin-top:16px">Valeurs</div>
        <p class="p">
          🔎 Esprit critique • 🎙️ expression • 🧠 rigueur • 🤝 respect du débat
        </p>
      </div>
    </section>
  `;
}

function ContactView() {
  return `
    <section class="card">
      <div class="card__inner">
        <div class="section-title">Contact</div>

        <p class="p">
          Pour proposer un sujet, un invité, ou juste envoyer un message :
        </p>

        <div style="display:grid; gap:10px; margin-top:14px;">
          <div class="card" style="background:rgba(255,255,255,.03); box-shadow:none;">
            <div class="card__inner">
              <div style="font-weight:900;">🌐 Site</div>
              <div style="color:var(--muted); margin-top:6px;">${escapeHTML(SITE.url)}</div>
              <button class="btn" id="copySite" style="margin-top:10px;">Copier l’URL</button>
            </div>
          </div>

          <div class="card" style="background:rgba(255,255,255,.03); box-shadow:none;">
            <div class="card__inner">
              <div style="font-weight:900;">📩 Email</div>
              <div style="color:var(--muted); margin-top:6px;">
                (mets ton email ici dans le code 😄)
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function LegalView(title, body) {
  return `
    <section class="card">
      <div class="card__inner">
        <div class="section-title">${escapeHTML(title)}</div>
        <p class="p">${escapeHTML(body)}</p>
      </div>
    </section>
  `;
}

async function render() {
  const app = el("#app");
  const hash = location.hash || "#/";
  setActiveNav();

  let episodes = [];
  try {
    episodes = await loadEpisodes();
    episodes.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  } catch (e) {
    console.error(e);
  }

  if (hash === "#/" || hash === "#") {
    app.innerHTML = HomeView(episodes);
  } else if (hash === "#/episodes") {
    app.innerHTML = EpisodesView(episodes);
  } else if (hash === "#/apropos") {
    app.innerHTML = AboutView();
  } else if (hash === "#/contact") {
    app.innerHTML = ContactView();
  } else if (hash === "#/mentions") {
    app.innerHTML = LegalView("Mentions légales", "Remplis ici : responsable de publication, hébergeur, contact, etc.");
  } else if (hash === "#/confidentialite") {
    app.innerHTML = LegalView("Confidentialité", "Explique ce que tu collectes (idéalement rien), cookies, stats, etc.");
  } else {
    app.innerHTML = LegalView("Page introuvable", "Le lien demandé n’existe pas.");
  }

  bindUI(episodes);
}

function bindUI(episodes) {
  const year = el("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const burger = el("#burger");
  const nav = document.querySelector(".nav");
  if (burger && nav) {
    burger.onclick = () => nav.classList.toggle("open");
    nav.querySelectorAll("a").forEach(a => a.onclick = () => nav.classList.remove("open"));
  }

  const copyLink = el("#copyLink");
  if (copyLink) {
    copyLink.onclick = async () => {
      try {
        await navigator.clipboard.writeText(SITE.url);
        toast("Lien copié ✅");
      } catch {
        toast("Impossible de copier 😭");
      }
    };
  }

  const copySite = el("#copySite");
  if (copySite) {
    copySite.onclick = async () => {
      try {
        await navigator.clipboard.writeText(SITE.url);
        toast("URL copiée ✅");
      } catch {
        toast("Copie bloquée 😭");
      }
    };
  }

  document.querySelectorAll("[data-play]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-play");
      const audio = document.querySelector(`[data-audio="${CSS.escape(id)}"]`);
      if (!audio) return;

      document.querySelectorAll("audio.audio").forEach(a => {
        if (a !== audio) {
          a.pause();
          a.style.display = "none";
        }
      });

      audio.style.display = "block";
      audio.play().catch(() => toast("Reclique si ton tel bloque l’audio 😅"));
    });
  });

  document.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy");
      const ep = episodes.find(e => e.id === id);
      const link = `${SITE.url}#/episodes`;
      const msg = ep ? `${SITE.name} — ${ep.title}\n${link}` : link;

      try {
        await navigator.clipboard.writeText(msg);
        toast("Texte de partage copié ✅");
      } catch {
        toast("Impossible de copier 😭");
      }
    });
  });

  const search = el("#search");
  const list = el("#episodeList");
  if (search && list) {
    const cards = Array.from(list.querySelectorAll(".episode"));
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      cards.forEach(card => {
        const id = card.getAttribute("data-ep");
        const ep = episodes.find(e => e.id === id);
        const hay = [ep?.title, ep?.description, ...(ep?.tags || [])].join(" ").toLowerCase();
        card.style.display = hay.includes(q) ? "" : "none";
      });
    });
  }
}

window.addEventListener("hashchange", render);
render();
