/* PEPPER · Calendrier & planning — interface (remplace l'ancienne section « Essentiels »)
   Données : les activités du voyage (localStorage via l'état de PEPPER).
   Carte : Leaflet + OpenStreetMap · Itinéraires : OSRM · Position : navigator.geolocation.watchPosition */
import * as C from "./planner-core.mjs";

const TEXT = {
  fr: {
    calendar: "Calendrier", today: "Aujourd’hui", planning: "Planning", route: "Itinéraire", add: "Ajouter",
    addActivity: "Ajouter une activité", newActivity: "Nouvelle activité", editActivity: "Modifier l’activité",
    title: "Titre", date: "Date", start: "Début", end: "Fin", place: "Lieu / adresse", locate: "Localiser",
    myPos: "Ma position", useMyPos: "Utiliser ma position", lat: "Latitude", lon: "Longitude", description: "Description",
    category: "Catégorie", color: "Couleur", auto: "Auto", save: "Enregistrer", cancel: "Annuler", del: "Supprimer",
    confirmDel: "Confirmer ?", close: "Fermer", prev: "Jour précédent", next: "Jour suivant",
    nEvents: n => n === 0 ? "Aucune activité" : n + (n === 1 ? " activité" : " activités"),
    nothingDay: "Rien de prévu ce jour-là.", nothingDayCta: "Ajoute ta première activité pour construire la journée.",
    upcoming: "À venir", noUpcoming: "Aucune activité à venir. Ajoute-en depuis un jour du calendrier.",
    nowLabel: "En cours", nextLabel: "Prochain", noCurrent: "Rien en cours pour le moment", allDone: "Plus rien de prévu au programme",
    until: "jusqu’à", left: "reste", inTime: "dans", leaveAt: "Partir à", leaveNow: "Il est temps de partir",
    walk: "Marche", bike: "Vélo", car: "Voiture", gpsOn: "GPS actif", gpsOff: "Position désactivée",
    gpsDenied: "Position refusée : autorise la localisation dans les réglages du navigateur.",
    gpsLost: "Signal GPS indisponible pour le moment… nouvelle tentative.", gpsUnsupported: "La géolocalisation n’est pas disponible sur cet appareil.",
    gpsInsecure: "La géolocalisation exige une connexion sécurisée (https).", gpsWait: "Recherche de ta position…",
    accuracy: "précision", recalc: "Recalculer", fit: "Cadrer", rerouted: "Itinéraire recalculé depuis ta position.",
    guideFrom: "Guidage vers", noGeo: n => n + (n === 1 ? " étape n’a pas de position GPS" : " étapes n’ont pas de position GPS") + " : ajoute une adresse ou des coordonnées.",
    locating: "Recherche des adresses…", step: "Étape", total: "Total", legs: "Trajets", noRoute: "Ajoute au moins deux activités localisées pour tracer l’itinéraire.",
    oneStop: "Une seule étape localisée : ajoute-en une autre pour tracer un trajet.", approx: "estimation à vol d’oiseau (itinéraire indisponible)",
    tripFileHint: "Un seul fichier JSON suffit : logement, trajets, activités (qui forment le calendrier) et billets PDF/images, rangés sur cet appareil.", importTrip: "Importer un fichier voyage", exportTrip: "Exporter le dossier complet", tools: "Outils du voyage", exportIcs: "Exporter le programme (.ics)", exportJson: "Sauvegarder (.json)", importJson: "Restaurer (.json)", copyCtx: "Copier le contexte",
    untimed: "Sans horaire", conflict: "Chevauchement", estimated: "durée estimée", noPlace: "Sans lieu",
    geoFound: "Position trouvée", geoMissing: "Adresse introuvable : saisis les coordonnées à la main.", geoBusy: "Recherche…",
    needTitle: "Donne un titre à l’activité.", needDate: "Choisis une date valide.", needTime: "Heure invalide.", needStart: "Indique l’heure de début avant l’heure de fin.",
    endAfter: "L’heure de fin doit suivre l’heure de début.", needGeo: "Latitude (−90 à 90) et longitude (−180 à 180) doivent être renseignées ensemble.",
    saved: "Activité enregistrée.", added: "Activité ajoutée au planning.", noTrip: "Crée d’abord un voyage.", ariaDay: "Planning du jour", ariaMap: "Carte de l’itinéraire",
    follow: "Suivre", sel: "sélectionné", out: "hors voyage"
  },
  en: {
    calendar: "Calendar", today: "Today", planning: "Schedule", route: "Route", add: "Add",
    addActivity: "Add an activity", newActivity: "New activity", editActivity: "Edit activity",
    title: "Title", date: "Date", start: "Start", end: "End", place: "Place / address", locate: "Locate",
    myPos: "My location", useMyPos: "Use my location", lat: "Latitude", lon: "Longitude", description: "Description",
    category: "Category", color: "Colour", auto: "Auto", save: "Save", cancel: "Cancel", del: "Delete",
    confirmDel: "Confirm?", close: "Close", prev: "Previous day", next: "Next day",
    nEvents: n => n === 0 ? "No activity" : n + (n === 1 ? " activity" : " activities"),
    nothingDay: "Nothing planned that day.", nothingDayCta: "Add your first activity to build the day.",
    upcoming: "Coming up", noUpcoming: "Nothing coming up. Add activities from a calendar day.",
    nowLabel: "Now", nextLabel: "Next", noCurrent: "Nothing going on right now", allDone: "Nothing else planned",
    until: "until", left: "left", inTime: "in", leaveAt: "Leave at", leaveNow: "Time to leave",
    walk: "Walk", bike: "Bike", car: "Car", gpsOn: "GPS on", gpsOff: "Location off",
    gpsDenied: "Location denied: allow location access in your browser settings.",
    gpsLost: "GPS signal unavailable for now… retrying.", gpsUnsupported: "Geolocation is not available on this device.",
    gpsInsecure: "Geolocation needs a secure connection (https).", gpsWait: "Finding your position…",
    accuracy: "accuracy", recalc: "Recalculate", fit: "Fit", rerouted: "Route recalculated from your position.",
    guideFrom: "Guiding to", noGeo: n => n + (n === 1 ? " stop has no GPS position" : " stops have no GPS position") + ": add an address or coordinates.",
    locating: "Looking up addresses…", step: "Stop", total: "Total", legs: "Legs", noRoute: "Add at least two located activities to draw the route.",
    oneStop: "Only one located stop: add another one to draw a route.", approx: "straight-line estimate (routing unavailable)",
    tripFileHint: "One JSON file is enough: stay, transport, activities (which make up the calendar) and PDF/image tickets, stored on this device.", importTrip: "Import a trip file", exportTrip: "Export the full trip file", tools: "Trip tools", exportIcs: "Export schedule (.ics)", exportJson: "Back up (.json)", importJson: "Restore (.json)", copyCtx: "Copy context",
    untimed: "No time", conflict: "Overlap", estimated: "estimated length", noPlace: "No place",
    geoFound: "Position found", geoMissing: "Address not found: enter coordinates by hand.", geoBusy: "Searching…",
    needTitle: "Give the activity a title.", needDate: "Pick a valid date.", needTime: "Invalid time.", needStart: "Set a start time before the end time.",
    endAfter: "The end time must be after the start time.", needGeo: "Latitude (−90 to 90) and longitude (−180 to 180) must be filled in together.",
    saved: "Activity saved.", added: "Activity added to the schedule.", noTrip: "Create a trip first.", ariaDay: "Day schedule", ariaMap: "Route map",
    follow: "Follow", sel: "selected", out: "outside trip"
  }
};
const CAT_EN = { Culture: "Culture", Architecture: "Architecture", Nature: "Nature", Restaurant: "Restaurant", Sortie: "Outing", Shopping: "Shopping", Transport: "Transport", Autre: "Other" };
const MODE_ICON = { walk: "🚶", bike: "🚲", car: "🚗" };
const PREF_MODE = "pepper-planner-mode-v1", PREF_GPS = "pepper-planner-gps-v1";
const ARRIVE_M = 60;

function store(key, value) {
  try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { /* stockage indisponible */ }
  return null;
}
let leafletPromise = null;
export function ensureLeaflet() {
  if (window.L && window.L.map) return Promise.resolve(true);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise(resolve => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "./assets/vendor/leaflet/leaflet.css"; document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = "./assets/vendor/leaflet/leaflet.js"; s.async = true;
    s.onload = () => resolve(!!(window.L && window.L.map));
    s.onerror = () => { s.remove(); leafletPromise = null; resolve(false); };
    document.head.appendChild(s);
  });
  return leafletPromise;
}

export function createPlanner(api) {
  const esc = api.esc;
  const lang = () => (api.lang() === "en" ? "en" : "fr");
  const t = (key, ...a) => { const v = (TEXT[lang()] || TEXT.fr)[key]; return typeof v === "function" ? v(...a) : v; };
  const locale = () => (lang() === "en" ? "en-GB" : "fr-FR");
  const dayFmt = (iso, opts) => new Intl.DateTimeFormat(locale(), opts).format(C.parseISO(iso));
  const catLabel = c => (lang() === "en" ? CAT_EN[c] || c : c);
  const nowDate = () => api.now();
  const todayISO = () => C.isoDate(nowDate());

  let root = null;            /* contenu du panneau « Calendrier » */
  let sel = null;             /* jour sélectionné (ISO) */
  let overlay = null, opener = null, tab = "plan";
  let ticker = null, lastNowSig = "";
  let mode = ["walk", "bike", "car"].includes(store(PREF_MODE)) ? store(PREF_MODE) : "walk";

  /* carte & GPS */
  let map = null, layers = null, mapReady = false;
  let watchId = null, userPos = null, follow = false, gpsMsg = "", gpsState = "off";
  let planned = { legs: [], stops: [], token: 0, missing: 0, busy: false };
  let guide = null, guideBusy = false;
  const watcher = C.createDetourWatcher({ thresholdM: 60, minFixes: 2, cooldownMs: 20000 });
  const routeCache = new Map(), etaCache = new Map(), etaPending = new Set();

  /* ---------- Données ---------- */
  const trip = () => api.trip();
  const acts = () => (trip() && trip().activities) || [];
  const dayEvents = iso => C.eventsForDay(acts(), iso);

  /* ---------- Panneau « Calendrier » ---------- */
  function panelHTML() {
    const tr = trip(), now = nowDate(), today = todayISO();
    const strip = C.buildStrip(tr, today, acts());
    if (!sel || !strip.some(d => d.iso === sel)) sel = C.defaultSelectedDay(strip, today);
    const todays = dayEvents(today), first = todays.find(e => e.start != null);
    const hero = '<div class="pl-hero"><div class="pl-date"><span class="pl-date-num">' + now.getDate() + '</span><div><strong>' + esc(dayFmt(today, { weekday: "long" })) + '</strong><small>' + esc(dayFmt(today, { month: "long", year: "numeric" })) + '</small></div></div>'
      + '<div class="pl-hero-side"><span class="pl-pill">' + esc(t("today")) + '</span><small>' + esc(t("nEvents", todays.length)) + (first ? " · " + esc(C.fmtTime(first.start)) : "") + '</small></div></div>';
    const chips = strip.map(d => {
      const label = dayFmt(d.iso, { weekday: "long", day: "numeric", month: "long" });
      const dots = d.dots.map(c => '<i style="background:' + c + '"></i>').join("") + (d.extra ? '<em>+' + d.extra + '</em>' : "");
      return '<button type="button" role="listitem" class="pl-day' + (d.isToday ? " is-today" : "") + (d.iso === sel ? " is-selected" : "") + (d.inTrip ? "" : " is-out") + (d.events.length ? " has-events" : "") + '" data-pl="day" data-iso="' + d.iso + '" aria-label="' + esc(label + (d.events.length ? ", " + t("nEvents", d.events.length) : "")) + '"' + (d.iso === sel ? ' aria-current="date"' : "") + '>'
        + '<small>' + esc(dayFmt(d.iso, { weekday: "short" }).replace(".", "")) + '</small><b>' + Number(d.iso.slice(8)) + '</b><span class="pl-dots">' + (dots || '<i class="pl-dot-empty"></i>') + '</span>'
        + '<small class="pl-mon">' + esc(dayFmt(d.iso, { month: "short" }).replace(".", "")) + '</small></button>';
    }).join("");
    const nowMs = now.getTime();
    const coming = C.allEvents(acts()).filter(e => { const f = C.atTime(e.date, e.end == null ? 1439 : e.end); return f && f.getTime() >= nowMs; }).slice(0, 6);
    const list = coming.length ? coming.map(e => '<button type="button" class="pl-up" style="--c:' + e.color + '" data-pl="day" data-iso="' + e.date + '" data-id="' + esc(e.id) + '"><span class="pl-up-bar"></span><span class="pl-up-time"><b>' + esc(e.start != null ? C.fmtTime(e.start) : "—") + '</b><small>' + esc(dayFmt(e.date, { day: "numeric", month: "short" }).replace(".", "")) + '</small></span><span class="pl-up-main"><strong>' + esc(e.title) + '</strong><small>' + esc(e.place || t("noPlace")) + '</small></span></button>').join("")
      : '<p class="pl-empty">' + esc(t("noUpcoming")) + '</p>';
    const tools = '<div class="pl-tools"><h4>' + esc(t("tools")) + '</h4><div class="pl-tools-grid">'
      + '<button type="button" class="pl-tool-main" data-action="import-activities"><span>⇪</span> ' + esc(t("importTrip")) + '</button>'
      + '<button type="button" class="pl-tool-main" data-action="export-trip-file"><span>⇩</span> ' + esc(t("exportTrip")) + '</button>'
      + '<button type="button" data-action="export-ics"><span>▦</span> ' + esc(t("exportIcs")) + '</button>'
      + '<button type="button" data-action="export-json"><span>↓</span> ' + esc(t("exportJson")) + '</button>'
      + '<button type="button" data-action="import-json"><span>↑</span> ' + esc(t("importJson")) + '</button>'
      + '<button type="button" data-action="copy-trip-context"><span>↥</span> ' + esc(t("copyCtx")) + '</button></div><p class="pl-tools-hint">' + esc(t("tripFileHint")) + '</p></div>';
    return hero + '<div class="pl-strip-wrap"><div class="pl-strip" role="list" aria-label="' + esc(t("calendar")) + '" tabindex="0">' + chips + '</div></div>'
      + '<button type="button" class="pl-today-btn" data-pl="go-today">' + esc(t("today")) + '</button>'
      + '<div class="pl-now" data-pl-now></div>'
      + '<div class="pl-section"><div class="pl-section-head"><h4>' + esc(t("upcoming")) + '</h4><button type="button" class="pl-add-inline" data-pl="add">＋ ' + esc(t("add")) + '</button></div><div class="pl-upcoming">' + list + '</div></div>' + tools;
  }
  function renderPanel() {
    if (!root || !trip()) return;
    const keep = root.querySelector(".pl-strip");
    const left = keep ? keep.scrollLeft : null;
    root.innerHTML = panelHTML();
    const strip = root.querySelector(".pl-strip");
    if (left != null) strip.scrollLeft = left; else scrollStripTo(root, sel || todayISO(), false);
    lastNowSig = ""; updateNow();
  }
  function scrollStripTo(scope, iso, smooth) {
    const strip = scope && scope.querySelector(".pl-strip"); if (!strip) return;
    const chip = strip.querySelector('[data-iso="' + iso + '"]'); if (!chip) return;
    const target = chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, target), behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  }

  /* ---------- Bandeau « En cours » ---------- */
  function travelOrigin(nextEv, info) {
    if (userPos && Date.now() - userPos.ts < 120000) return { geo: { lat: userPos.lat, lon: userPos.lon }, live: true };
    const evs = dayEvents(nextEv.date).filter(e => e.geo && e.start != null && e.start < (nextEv.start == null ? 1440 : nextEv.start));
    const prev = (info.current && info.current.event.geo ? info.current.event : null) || evs[evs.length - 1];
    return prev && prev.geo ? { geo: prev.geo, live: false } : null;
  }
  function etaFor(origin, dest, live) {
    const r = p => p.lat.toFixed(live ? 3 : 4) + "," + p.lon.toFixed(live ? 3 : 4);
    const key = mode + "|" + r(origin) + "|" + r(dest) + (live ? "|" + Math.floor(Date.now() / 45000) : "");
    if (etaCache.has(key)) return etaCache.get(key);
    if (!etaPending.has(key)) {
      etaPending.add(key);
      C.fetchRoute((u, o) => fetch(u, o), mode, origin, dest).then(route => { etaCache.set(key, route); etaPending.delete(key); lastNowSig = ""; }).catch(() => etaPending.delete(key));
    }
    return null;
  }
  /* Version compacte (surcouche du jour) : trois lignes au maximum pour laisser la place à la carte. */
  function nowCompactHTML(info) {
    const today = todayISO();
    let html = '<div class="pl-nc">';
    if (info.current) {
      const c = info.current;
      html += '<div class="pl-nc-row is-live" style="--c:' + c.event.color + '"><span class="pl-live"><i></i>' + esc(t("nowLabel")) + '</span><strong>' + esc(c.event.title) + '</strong><small>' + esc(t("left")) + ' <span data-pl-left>' + esc(C.fmtDuration(c.msLeft / 1000)) + '</span></small></div>';
    } else html += '<div class="pl-nc-row is-idle"><span class="pl-live"><i></i>' + esc(t("nowLabel")) + '</span><strong class="mute">' + esc(info.next ? t("noCurrent") : t("allDone")) + '</strong></div>';
    if (info.next) {
      const n = info.next, ev = n.event;
      html += '<div class="pl-nc-row is-next" style="--c:' + ev.color + '"><span class="pl-next-label">' + esc(t("nextLabel")) + '</span><strong>' + esc(ev.title) + '</strong><b data-pl-count>' + esc(C.fmtCountdown(n.msToStart, lang())) + '</b></div>';
      const origin = ev.geo ? travelOrigin(ev, info) : null;
      if (ev.geo && origin) {
        let route = null;
        if (guide && guide.targetId === ev.id && userPos && origin.live) route = guideRemaining();
        if (!route) route = etaFor(origin.geo, ev.geo, origin.live);
        if (route) {
          const leave = new Date(n.startAt.getTime() - route.duration * 1000 - 5 * 60000), late = leave.getTime() <= nowDate().getTime();
          html += '<div class="pl-nc-travel"><span>' + MODE_ICON[mode] + ' ' + esc(C.fmtDuration(route.duration)) + ' · ' + esc(C.fmtDistance(route.distance, lang())) + (route.approx ? ' ≈' : '') + '</span><b class="' + (late ? "is-late" : "") + '">' + esc(late ? t("leaveNow") : t("leaveAt") + " " + C.fmtTime(leave.getHours() * 60 + leave.getMinutes())) + '</b></div>';
        }
      }
    }
    return html + '</div>';
  }
  function nowCardHTML(info) {
    const today = todayISO();
    let html = "";
    if (info.current) {
      const c = info.current, span = c.endAt - c.startAt, done = Math.min(100, Math.max(0, (1 - c.msLeft / span) * 100));
      html += '<div class="pl-now-row is-live" style="--c:' + c.event.color + '"><span class="pl-live"><i></i>' + esc(t("nowLabel")) + '</span><strong>' + esc(c.event.title) + '</strong>'
        + '<small>' + esc(t("until")) + ' ' + C.fmtTime(c.event.end) + ' · ' + esc(t("left")) + ' <span data-pl-left>' + esc(C.fmtDuration(c.msLeft / 1000)) + '</span></small><div class="pl-progress"><span style="width:' + done.toFixed(1) + '%"></span></div></div>';
    } else {
      html += '<div class="pl-now-row is-idle"><span class="pl-live"><i></i>' + esc(t("nowLabel")) + '</span><small>' + esc(info.next ? t("noCurrent") : t("allDone")) + '</small></div>';
    }
    if (info.next) {
      const n = info.next, ev = n.event;
      let travel = "";
      const origin = ev.geo ? travelOrigin(ev, info) : null;
      if (ev.geo && origin) {
        let route = null;
        if (guide && guide.targetId === ev.id && userPos && origin.live) route = guideRemaining();
        if (!route) route = etaFor(origin.geo, ev.geo, origin.live);
        if (route) {
          const leave = new Date(n.startAt.getTime() - route.duration * 1000 - 5 * 60000);
          const late = leave.getTime() <= nowDate().getTime();
          travel = '<div class="pl-travel"><span>' + MODE_ICON[mode] + ' ' + esc(C.fmtDuration(route.duration)) + ' · ' + esc(C.fmtDistance(route.distance, lang())) + (route.approx ? ' ≈' : '') + '</span><b class="' + (late ? "is-late" : "") + '">' + esc(late ? t("leaveNow") : t("leaveAt") + " " + C.fmtTime(leave.getHours() * 60 + leave.getMinutes())) + '</b></div>';
        }
      }
      html += '<div class="pl-now-row is-next" style="--c:' + ev.color + '"><span class="pl-next-label">' + esc(t("nextLabel")) + '</span><strong>' + esc(ev.title) + '</strong>'
        + '<div class="pl-countdown"><small>' + esc(t("inTime")) + '</small><b data-pl-count>' + esc(C.fmtCountdown(n.msToStart, lang())) + '</b><small>· ' + (ev.date === today ? "" : esc(dayFmt(ev.date, { weekday: "short", day: "numeric", month: "short" }).replace(".", "")) + " ") + C.fmtTime(ev.start) + '</small></div>' + travel + '</div>';
    }
    return html;
  }
  function guideRemaining() {
    if (!guide || !userPos || !guide.coords || guide.coords.length < 2) return null;
    const rest = C.remainingAlongM(guide.coords, userPos), total = Math.max(1, guide.distance);
    return { distance: rest, duration: guide.duration * Math.min(1, rest / total), approx: !!guide.approx };
  }
  function updateNow() {
    const holders = [root && root.querySelector("[data-pl-now]"), overlay && overlay.querySelector("[data-pl-now]")].filter(Boolean);
    if (!holders.length || !trip()) return;
    const info = C.nowInfo(acts(), nowDate());
    const sig = (info.current ? info.current.event.id : "-") + "|" + (info.next ? info.next.event.id : "-") + "|" + mode + "|" + (userPos ? "u" : "n") + "|" + etaCache.size + "|" + (guide ? guide.coords.length : 0) + "|" + lang() + "|" + Math.floor(Date.now() / 30000);
    if (sig !== lastNowSig || holders.some(h => !h.firstChild)) {
      lastNowSig = sig;
      const full = nowCardHTML(info), compact = nowCompactHTML(info);
      holders.forEach(h => { h.innerHTML = h.closest(".pl-overlay") ? compact : full; h.classList.toggle("is-empty", !info.current && !info.next); });
    }
    holders.forEach(h => {
      const c = h.querySelector("[data-pl-count]"); if (c && info.next) c.textContent = C.fmtCountdown(info.next.msToStart, lang());
      const l = h.querySelector("[data-pl-left]"); if (l && info.current) l.textContent = C.fmtDuration(info.current.msLeft / 1000);
    });
  }
  function startTicker() {
    if (ticker) return;
    ticker = setInterval(() => {
      const panelVisible = root && root.isConnected && root.closest(".sheet-body");
      if (!panelVisible && !overlay) { stopTicker(); return; }
      updateNow();
      if (overlay && sel === todayISO() && new Date().getSeconds() === 0) renderPlan();
    }, 1000);
  }
  function stopTicker() { clearInterval(ticker); ticker = null; }

  /* ---------- Planning détaillé (surcouche plein écran) ---------- */
  function openDay(iso, focusId) {
    if (!trip()) { api.toast(t("noTrip"), "error"); return; }
    sel = iso;
    if (overlay) { renderOverlay(); return; }
    opener = document.activeElement;
    overlay = document.createElement("div");
    overlay.className = "pl-overlay";
    overlay.innerHTML = '<div class="pl-sheet" role="dialog" aria-modal="true" aria-label="' + esc(t("ariaDay")) + '">'
      + '<header class="pl-head"><button type="button" class="pl-icon" data-pl="close" aria-label="' + esc(t("close")) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
      + '<div class="pl-head-nav"><button type="button" class="pl-icon" data-pl="prev" aria-label="' + esc(t("prev")) + '">‹</button><div class="pl-head-title" aria-live="polite"></div><button type="button" class="pl-icon" data-pl="next" aria-label="' + esc(t("next")) + '">›</button></div>'
      + '<button type="button" class="pl-add" data-pl="add">＋<span> ' + esc(t("add")) + '</span></button></header>'
      + '<nav class="pl-tabs" role="tablist"><button type="button" role="tab" data-pl="tab" data-tab="plan">' + esc(t("planning")) + '</button><button type="button" role="tab" data-pl="tab" data-tab="route">' + esc(t("route")) + '</button></nav>'
      + '<div class="pl-now" data-pl-now></div>'
      + '<div class="pl-body"><section class="pl-pane" data-pane="plan"></section><section class="pl-pane" data-pane="route">' + routeSkeleton() + '</section></div>'
      + '<button type="button" class="pl-fab" data-pl="add" aria-label="' + esc(t("addActivity")) + '">＋</button>'
      + '<div class="pl-form-layer" hidden></div></div>';
    document.body.appendChild(overlay);
    document.body.classList.add("pl-open");
    overlay.addEventListener("click", onOverlayClick);
    overlay.addEventListener("submit", onFormSubmit);
    document.addEventListener("keydown", onEscape, true);
    overlay.addEventListener("input", e => { if (e.target.closest(".pl-form")) clearFormError(); });
    tab = matchMedia("(min-width:960px)").matches ? "plan" : tab;
    renderOverlay();
    requestAnimationFrame(() => overlay && overlay.classList.add("is-open"));
    startTicker();
    overlay.querySelector('[data-pl="close"]').focus({ preventScroll: true });
    if (focusId) setTimeout(() => { const el = overlay && overlay.querySelector('[data-ev="' + CSS.escape(focusId) + '"]'); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 280);
    autoResumeGps();
  }
  /* Échap ferme d'abord le formulaire, puis la surcouche — sans fermer le panneau « Calendrier » en dessous. */
  function onEscape(e) {
    if (e.key !== "Escape" || !overlay) return;
    e.stopPropagation(); e.preventDefault();
    if (!formLayer().hidden) closeForm(); else closeDay();
  }
  function closeDay() {
    if (!overlay) return;
    document.removeEventListener("keydown", onEscape, true);
    stopTracking(false);
    destroyMap();
    const el = overlay; overlay = null;
    el.classList.remove("is-open"); el.classList.add("is-closing");
    document.body.classList.remove("pl-open");
    setTimeout(() => el.remove(), 240);
    renderPanel();
    if (opener && opener.isConnected) { try { opener.focus({ preventScroll: true }); } catch (e) { /* ignoré */ } }
    opener = null;
  }
  const formLayer = () => overlay.querySelector(".pl-form-layer");
  function renderOverlay() {
    if (!overlay) return;
    const strip = C.buildStrip(trip(), todayISO(), acts());
    if (!strip.some(d => d.iso === sel)) { /* jour hors bandeau : on l'accepte quand même */ }
    const evs = dayEvents(sel), timed = evs.filter(e => e.start != null && e.end != null);
    const span = timed.length ? C.fmtDuration((Math.max(...timed.map(e => e.end)) - Math.min(...timed.map(e => e.start))) * 60) : "";
    overlay.querySelector(".pl-head-title").innerHTML = '<strong>' + esc(dayFmt(sel, { weekday: "long", day: "numeric", month: "long" })) + (sel === todayISO() ? ' <span class="pl-pill sm">' + esc(t("today")) + '</span>' : '') + '</strong><small>' + esc(t("nEvents", evs.length)) + (span ? " · " + esc(span) : "") + '</small>';
    overlay.dataset.tab = tab;
    overlay.querySelectorAll(".pl-tabs [data-tab]").forEach(b => { const on = b.dataset.tab === tab; b.setAttribute("aria-selected", on ? "true" : "false"); b.classList.toggle("is-on", on); });
    overlay.querySelectorAll(".pl-pane").forEach(p => p.classList.toggle("is-on", p.dataset.pane === tab));
    renderPlan();
    syncModeButtons();
    lastNowSig = ""; updateNow();
    if (tab === "route" || matchMedia("(min-width:960px)").matches) showRoute();
  }
  function renderPlan() {
    const pane = overlay && overlay.querySelector('[data-pane="plan"]'); if (!pane) return;
    const evs = dayEvents(sel), conflicts = C.overlappingIds(evs), now = nowDate(), isToday = sel === todayISO(), nowMin = now.getHours() * 60 + now.getMinutes();
    if (!evs.length) { pane.innerHTML = '<div class="pl-blank"><div class="pl-blank-ico">🗓</div><strong>' + esc(t("nothingDay")) + '</strong><p>' + esc(t("nothingDayCta")) + '</p><button type="button" class="pl-primary" data-pl="add">＋ ' + esc(t("addActivity")) + '</button></div>'; return; }
    let html = '<div class="pl-timeline">', lineDone = !isToday;
    evs.forEach(e => {
      if (!lineDone && e.start != null && e.start > nowMin) { html += '<div class="pl-nowline"><span>' + C.fmtTime(nowMin) + '</span><i></i></div>'; lineDone = true; }
      const time = e.start != null ? '<b>' + C.fmtTime(e.start) + '</b><span>' + C.fmtTime(e.end) + '</span>' : '<b class="pl-untimed">' + esc(t("untimed")) + '</b>';
      const badges = '<span class="pl-badge" style="--c:' + e.color + '">' + esc(catLabel(e.category)) + '</span>' + (conflicts.has(e.id) ? '<span class="pl-badge warn">⚠ ' + esc(t("conflict")) + '</span>' : '') + (e.place && !e.geo ? '<span class="pl-badge muted">📍✕</span>' : '') + (e.estimated ? '<span class="pl-badge muted">' + esc(t("estimated")) + '</span>' : '');
      html += '<article class="pl-ev" style="--c:' + e.color + '" data-ev="' + esc(e.id) + '"><div class="pl-ev-time">' + time + '</div><span class="pl-ev-bar" aria-hidden="true"></span>'
        + '<button type="button" class="pl-ev-main" data-pl="edit" data-id="' + esc(e.id) + '"><strong>' + esc(e.title) + '</strong>' + (e.place ? '<small>📍 ' + esc(e.place) + '</small>' : "") + (e.description ? '<p>' + esc(e.description) + '</p>' : "") + '<span class="pl-badges">' + badges + '</span></button>'
        + '<div class="pl-ev-actions"><button type="button" class="pl-icon sm" data-pl="edit" data-id="' + esc(e.id) + '" aria-label="' + esc(t("editActivity")) + '">✎</button><button type="button" class="pl-icon sm danger" data-pl="del" data-id="' + esc(e.id) + '" aria-label="' + esc(t("del")) + '">🗑</button></div></article>';
    });
    if (!lineDone) html += '<div class="pl-nowline"><span>' + C.fmtTime(nowMin) + '</span><i></i></div>';
    pane.innerHTML = html + '</div>';
  }

  /* ---------- Formulaire (création / modification) ---------- */
  function openForm(id, presetDate) {
    if (!overlay) { openDay(presetDate || sel || todayISO()); }
    const a = id ? acts().find(x => x.id === id) : null;
    const e = a ? C.toEvent(a) : null, g = e && e.geo;
    const colors = '<button type="button" class="pl-swatch auto' + (!(a && C.validColor(a.color)) ? " is-on" : "") + '" data-pl="swatch" data-color="" aria-label="' + esc(t("auto")) + '">A</button>'
      + C.COLOR_CHOICES.map(c => '<button type="button" class="pl-swatch' + (a && C.validColor(a.color) === c ? " is-on" : "") + '" data-pl="swatch" data-color="' + c + '" style="--c:' + c + '" aria-label="' + c + '"></button>').join("");
    const layer = formLayer();
    layer.hidden = false;
    layer.innerHTML = '<div class="pl-form-backdrop" data-pl="form-close"></div><form class="pl-form" novalidate autocomplete="off" role="dialog" aria-modal="true" aria-label="' + esc(a ? t("editActivity") : t("newActivity")) + '" data-id="' + esc(a ? a.id : "") + '" data-orig-lat="' + (g ? g.lat : "") + '" data-orig-lon="' + (g ? g.lon : "") + '">'
      + '<div class="pl-grip" aria-hidden="true"></div><header><h3>' + esc(a ? t("editActivity") : t("newActivity")) + '</h3><button type="button" class="pl-icon sm" data-pl="form-close" aria-label="' + esc(t("close")) + '">×</button></header>'
      + '<div class="pl-form-scroll">'
      + '<label class="pl-field"><span>' + esc(t("title")) + ' *</span><input name="title" required maxlength="120" enterkeyhint="next" value="' + esc(a ? a.name : "") + '" placeholder="Musée d’Orsay"></label>'
      + '<div class="pl-row3"><label class="pl-field"><span>' + esc(t("date")) + ' *</span><input type="date" name="date" required value="' + esc(a ? a.date || sel : presetDate || sel || todayISO()) + '"></label>'
      + '<label class="pl-field"><span>' + esc(t("start")) + '</span><input type="time" name="start" value="' + esc(a ? a.startTime || "" : "") + '"></label>'
      + '<label class="pl-field"><span>' + esc(t("end")) + '</span><input type="time" name="end" value="' + esc(e && e.start != null && !e.estimated ? C.fmtTime(e.end) : "") + '"></label></div>'
      + '<label class="pl-field"><span>' + esc(t("place")) + '</span><span class="pl-inline"><input name="place" maxlength="200" value="' + esc(a ? a.address || "" : "") + '" placeholder="62 Rue de Lille, 75007 Paris"><button type="button" class="pl-chip" data-pl="geocode">📍 ' + esc(t("locate")) + '</button></span></label>'
      + '<div class="pl-row2"><label class="pl-field"><span>' + esc(t("lat")) + '</span><input name="lat" inputmode="decimal" autocomplete="off" value="' + (g ? g.lat.toFixed(6) : "") + '" placeholder="48.8606"></label>'
      + '<label class="pl-field"><span>' + esc(t("lon")) + '</span><input name="lon" inputmode="decimal" autocomplete="off" value="' + (g ? g.lon.toFixed(6) : "") + '" placeholder="2.3376"></label></div>'
      + '<p class="pl-geo-msg" role="status"></p><button type="button" class="pl-chip wide" data-pl="use-pos"' + (userPos ? "" : " hidden") + '>◎ ' + esc(t("useMyPos")) + '</button>'
      + '<label class="pl-field"><span>' + esc(t("description")) + '</span><textarea name="description" rows="3" maxlength="600">' + esc(a ? a.description || "" : "") + '</textarea></label>'
      + '<div class="pl-row2"><label class="pl-field"><span>' + esc(t("category")) + '</span><select name="category">' + C.CATEGORIES.map(c => '<option value="' + c + '"' + ((a && a.category || "Autre") === c ? " selected" : "") + '>' + esc(catLabel(c)) + '</option>').join("") + '</select></label>'
      + '<div class="pl-field"><span>' + esc(t("color")) + '</span><div class="pl-colors">' + colors + '</div><input type="hidden" name="color" value="' + esc(a ? C.validColor(a.color) : "") + '"></div></div>'
      + '<p class="pl-err" role="alert" aria-live="assertive"></p></div>'
      + '<footer>' + (a ? '<button type="button" class="pl-danger" data-pl="del" data-id="' + esc(a.id) + '">🗑 ' + esc(t("del")) + '</button>' : "") + '<span class="grow"></span><button type="button" class="pl-ghost" data-pl="form-close">' + esc(t("cancel")) + '</button><button type="submit" class="pl-primary">' + esc(t("save")) + '</button></footer></form>';
    requestAnimationFrame(() => { layer.classList.add("is-on"); const f = layer.querySelector('[name="title"]'); if (f && !a) f.focus({ preventScroll: true }); });
  }
  function closeForm() {
    if (!overlay) return;
    const layer = formLayer(); layer.classList.remove("is-on");
    setTimeout(() => { if (overlay && !layer.classList.contains("is-on")) { layer.hidden = true; layer.innerHTML = ""; } }, 220);
  }
  function clearFormError() { const p = overlay && overlay.querySelector(".pl-err"); if (p) p.textContent = ""; overlay && overlay.querySelectorAll(".pl-field.has-error").forEach(x => x.classList.remove("has-error")); }
  function showFormErrors(form, errors) {
    const map = { title: ["title", "needTitle"], date: ["date", "needDate"], start: ["start", errors.start === "needStart" ? "needStart" : "needTime"], end: ["end", errors.end === "endAfterStart" ? "endAfter" : "needTime"], geo: ["lat", "needGeo"] };
    let first = null;
    for (const k of Object.keys(errors)) {
      const [field, msg] = map[k] || [k, "needTitle"];
      const input = form.elements[field]; if (input) { input.closest(".pl-field")?.classList.add("has-error"); if (!first) { first = input; form.querySelector(".pl-err").textContent = t(msg); } }
      if (k === "geo" && form.elements.lon) form.elements.lon.closest(".pl-field")?.classList.add("has-error");
    }
    if (first) first.focus({ preventScroll: false });
  }
  function onFormSubmit(e) {
    const form = e.target.closest(".pl-form"); if (!form) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    const v = C.validateEventInput({ title: d.title, date: d.date, start: d.start, end: d.end, place: d.place, lat: d.lat, lon: d.lon, description: d.description, category: d.category, color: d.color });
    clearFormError();
    if (!v.ok) { showFormErrors(form, v.errors); return; }
    saveEvent(form.dataset.id, v.clean);
  }
  function sameCoord(a, b) { return Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lon - b.lon) < 1e-6; }
  function saveEvent(id, c) {
    const tr = trip(); if (!tr) return;
    let a = id ? tr.activities.find(x => x.id === id) : null;
    const isNew = !a;
    if (isNew) { a = { id: api.uid(), done: false, status: "À organiser", createdAt: new Date().toISOString() }; tr.activities.push(a); }
    const oldPlace = a.address || "", orig = C.validGeo(a.geo);
    Object.assign(a, {
      name: c.title, date: c.date, startTime: c.start != null ? C.fmtTime(c.start) : "", endTime: c.end != null ? C.fmtTime(c.end) : "",
      duration: c.start != null && c.end != null ? c.end - c.start : (c.start != null ? a.duration || null : null),
      address: c.place, description: c.description, category: c.category, color: c.color || ""
    });
    if (c.geo) {
      if (orig && sameCoord(orig, c.geo)) { if (!a.geo.manual && c.place !== oldPlace) a.geo = null; }
      else a.geo = { lat: c.geo.lat, lon: c.geo.lon, label: c.place || "", manual: true };
    } else a.geo = null;
    sel = c.date;
    api.persist();
    closeForm();
    api.toast(isNew ? t("added") : t("saved"));
    refreshAll();
    if (!a.geo && a.address) geocodeActivity(a);
  }
  const geoTried = new Set();
  async function geocodeActivity(a) {
    if (geoTried.has(a.id + "|" + a.address)) return;
    geoTried.add(a.id + "|" + a.address);
    try {
      const g = await api.geocode(a.address + (trip().destination ? ", " + trip().destination : ""));
      if (g && !a.geo) { a.geo = { lat: g.lat, lon: g.lon, label: g.label || a.address }; api.persist(); refreshAll(); }
    } catch (e) { /* hors ligne : l'étape restera sans position */ }
  }
  async function formGeocode(form) {
    const place = form.elements.place.value.trim(), msg = form.querySelector(".pl-geo-msg");
    if (!place) { form.elements.place.focus(); return; }
    msg.textContent = t("geoBusy"); msg.dataset.state = "";
    try {
      const g = await api.geocode(place + (trip().destination ? ", " + trip().destination : ""));
      if (g) { form.elements.lat.value = g.lat.toFixed(6); form.elements.lon.value = g.lon.toFixed(6); msg.textContent = "✓ " + t("geoFound") + (g.label ? " : " + g.label : ""); msg.dataset.state = "ok"; }
      else { msg.textContent = t("geoMissing"); msg.dataset.state = "warn"; }
    } catch (err) { msg.textContent = t("geoMissing"); msg.dataset.state = "warn"; }
  }

  /* ---------- Itinéraire : carte Leaflet ---------- */
  function routeSkeleton() {
    return '<div class="pl-route-bar"><div class="pl-modes" role="group" aria-label="' + esc(t("route")) + '">'
      + ["walk", "bike", "car"].map(m => '<button type="button" data-pl="mode" data-mode="' + m + '"><span>' + MODE_ICON[m] + '</span> ' + esc(t(m)) + '</button>').join("") + '</div>'
      + '<div class="pl-route-tools"><button type="button" class="pl-chip" data-pl="locate" aria-pressed="false">◎ ' + esc(t("myPos")) + '</button><button type="button" class="pl-chip" data-pl="fit">⤢ ' + esc(t("fit")) + '</button><button type="button" class="pl-chip" data-pl="recalc">⟳ ' + esc(t("recalc")) + '</button></div></div>'
      + '<div class="pl-map-wrap"><div class="pl-map" id="pl-map" role="application" aria-label="' + esc(t("ariaMap")) + '"></div><div class="pl-map-msg" role="status"></div></div>'
      + '<div class="pl-gps" role="status" hidden></div><div class="pl-legs"></div>';
  }
  function syncModeButtons() {
    if (!overlay) return;
    overlay.querySelectorAll('[data-pl="mode"]').forEach(b => { const on = b.dataset.mode === mode; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    const loc = overlay.querySelector('[data-pl="locate"]'); if (loc) { loc.classList.toggle("is-on", watchId != null); loc.setAttribute("aria-pressed", watchId != null ? "true" : "false"); }
  }
  function mapMsg(text) { const m = overlay && overlay.querySelector(".pl-map-msg"); if (m) { m.textContent = text || ""; m.classList.toggle("is-on", !!text); } }
  async function showRoute() {
    if (!overlay) return;
    const ok = await ensureLeaflet();
    if (!overlay) return;
    if (!ok) { mapMsg("Carte indisponible (hors ligne ?)."); return; }
    initMap();
    setTimeout(() => { if (map) { map.invalidateSize(); } }, 60);
    await computePlanned(true);
  }
  function initMap() {
    if (map || !overlay) return;
    const el = overlay.querySelector("#pl-map"); if (!el) return;
    const L = window.L;
    map = L.map(el, { zoomControl: false, attributionControl: true, worldCopyJump: true, preferCanvas: true }).setView(trip() && trip().geo ? [trip().geo.lat, trip().geo.lon] : [46.6, 2.4], trip() && trip().geo ? 12 : 5);
    L.control.zoom({ position: "bottomright", zoomInTitle: "+", zoomOutTitle: "−" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener noreferrer\">OpenStreetMap</a>" }).addTo(map);
    layers = { planned: L.layerGroup().addTo(map), guide: L.layerGroup().addTo(map), pins: L.layerGroup().addTo(map), me: L.layerGroup().addTo(map) };
    map.on("dragstart", () => { follow = false; });
    mapReady = true;
    if (userPos) drawUser();
  }
  function destroyMap() { if (map) { map.remove(); map = null; layers = null; mapReady = false; } planned.token++; guide = null; }

  const keyOf = (m, a, b) => m + "|" + a.lat.toFixed(5) + "," + a.lon.toFixed(5) + ">" + b.lat.toFixed(5) + "," + b.lon.toFixed(5);
  async function legRoute(a, b) {
    const k = keyOf(mode, a, b);
    if (routeCache.has(k)) return routeCache.get(k);
    const r = await C.fetchRoute((u, o) => fetch(u, o), mode, a, b);
    if (!r.approx) routeCache.set(k, r);
    return r;
  }
  /* Calcule le tracé complet du jour : chaque étape localisée, dans l'ordre chronologique (sans horaire en dernier). */
  async function computePlanned(fitAfter) {
    if (!overlay || !mapReady) return;
    const token = ++planned.token;
    let evs = dayEvents(sel);
    const noGeo = evs.filter(e => !e.geo && e.place);
    if (noGeo.length) {
      mapMsg(t("locating"));
      for (const e of noGeo.slice(0, 8)) { if (token !== planned.token || !overlay) return; await geocodeActivity(e.raw); }
      evs = dayEvents(sel);
    }
    if (token !== planned.token || !overlay) return;
    const stops = evs.filter(e => e.geo);
    const missing = evs.length - stops.length;
    planned.stops = stops; planned.missing = missing;
    drawPins(stops);
    layers.planned.clearLayers();
    const legsEl = overlay.querySelector(".pl-legs");
    if (stops.length < 2) {
      planned.legs = [];
      mapMsg(stops.length === 1 ? t("oneStop") : (evs.length ? "" : ""));
      legsEl.innerHTML = (missing ? '<p class="pl-warn">' + esc(t("noGeo", missing)) + '</p>' : "") + '<p class="pl-empty">' + esc(t("noRoute")) + '</p>';
      fitView(); guideTick(); return;
    }
    mapMsg("");
    const results = await Promise.all(stops.slice(0, -1).map((s, i) => legRoute(s.geo, stops[i + 1].geo)));
    if (token !== planned.token || !overlay || !layers) return;
    planned.legs = results.map((r, i) => ({ ...r, fromId: stops[i].id, toId: stops[i + 1].id, color: stops[i + 1].color }));
    for (const leg of planned.legs) {
      const L = window.L;
      L.polyline(leg.coords, { color: "#fff", weight: 9, opacity: .92, lineCap: "round", lineJoin: "round" }).addTo(layers.planned);
      L.polyline(leg.coords, { color: leg.color, weight: 5, opacity: 1, dashArray: leg.approx ? "2 9" : null, lineCap: "round", lineJoin: "round" }).addTo(layers.planned);
    }
    const dist = planned.legs.reduce((s, l) => s + l.distance, 0), dur = planned.legs.reduce((s, l) => s + l.duration, 0), approx = planned.legs.some(l => l.approx);
    legsEl.innerHTML = '<div class="pl-summary"><strong>' + esc(t("total")) + '</strong><span>' + MODE_ICON[mode] + ' ' + esc(C.fmtDistance(dist, lang())) + ' · ' + esc(C.fmtDuration(dur)) + (approx ? ' ≈' : '') + '</span></div>'
      + (missing ? '<p class="pl-warn">' + esc(t("noGeo", missing)) + '</p>' : "") + (approx ? '<p class="pl-warn">' + esc(t("approx")) + '</p>' : "")
      + '<ol class="pl-leg-list">' + planned.legs.map((l, i) => '<li style="--c:' + l.color + '"><span class="pl-leg-n">' + (i + 1) + '→' + (i + 2) + '</span><span class="pl-leg-names">' + esc(stops[i].title) + ' → ' + esc(stops[i + 1].title) + '</span><b>' + esc(C.fmtDuration(l.duration)) + ' · ' + esc(C.fmtDistance(l.distance, lang())) + '</b></li>').join("") + '</ol>';
    if (fitAfter !== false) fitView();
    guideTick(true);
    lastNowSig = ""; updateNow();
  }
  function drawPins(stops) {
    if (!layers) return;
    const L = window.L; layers.pins.clearLayers();
    stops.forEach((s, i) => {
      const icon = L.divIcon({ className: "pl-pin-wrap", html: '<div class="pl-pin" style="--c:' + s.color + '"><span>' + (i + 1) + '</span></div>', iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -16] });
      const popup = '<strong>' + esc(s.title) + '</strong><br>' + (s.start != null ? esc(C.fmtTime(s.start)) + " – " + esc(C.fmtTime(s.end)) + "<br>" : "") + esc(s.place || "");
      L.marker([s.geo.lat, s.geo.lon], { icon, keyboard: true, title: s.title, riseOnHover: true }).bindPopup(popup).addTo(layers.pins);
    });
  }
  function fitView() {
    if (!map) return;
    const pts = planned.stops.map(s => [s.geo.lat, s.geo.lon]);
    if (userPos) pts.push([userPos.lat, userPos.lon]);
    if (pts.length === 1) map.setView(pts[0], 15);
    else if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16 });
  }

  /* ---------- Géolocalisation temps réel ---------- */
  function setGps(state, msg) {
    gpsState = state; gpsMsg = msg || "";
    const el = overlay && overlay.querySelector(".pl-gps");
    const text = gpsMsg + (guide && state === "ok" && guide.title ? " · " + t("guideFrom") + " " + guide.title : "");
    if (el) { el.dataset.state = state; el.textContent = text; el.hidden = !text; }
    syncModeButtons();
  }
  function startTracking(userInitiated) {
    if (watchId != null || !overlay) return;
    if (!("geolocation" in navigator)) { setGps("warn", t("gpsUnsupported")); return; }
    if (!window.isSecureContext) { setGps("warn", t("gpsInsecure")); return; }
    setGps("wait", t("gpsWait"));
    follow = true;
    store(PREF_GPS, "1");
    watchId = navigator.geolocation.watchPosition(onFix, onGeoError, { enableHighAccuracy: true, maximumAge: 3000, timeout: 25000 });
    syncModeButtons();
    if (userInitiated && map) mapMsg("");
  }
  function stopTracking(forget) {
    if (watchId != null) { try { navigator.geolocation.clearWatch(watchId); } catch (e) { /* ignoré */ } watchId = null; }
    if (forget) { store(PREF_GPS, "0"); userPos = null; guide = null; if (layers) { layers.me.clearLayers(); layers.guide.clearLayers(); } setGps("off", ""); }
    follow = false; syncModeButtons();
  }
  async function autoResumeGps() {
    if (store(PREF_GPS) !== "1" || !navigator.permissions || !navigator.permissions.query) return;
    try { const p = await navigator.permissions.query({ name: "geolocation" }); if (p.state === "granted" && overlay) startTracking(false); } catch (e) { /* non supporté */ }
  }
  function onGeoError(err) {
    if (err && err.code === 1) { stopTracking(true); setGps("warn", t("gpsDenied")); return; }
    setGps("warn", t("gpsLost"));
  }
  function onFix(pos) {
    const c = pos.coords;
    userPos = { lat: c.latitude, lon: c.longitude, acc: c.accuracy || 0, ts: Date.now(), heading: c.heading };
    setGps("ok", t("gpsOn") + " · " + t("accuracy") + " ±" + Math.round(userPos.acc) + " m");
    drawUser();
    if (follow && map) map.panTo([userPos.lat, userPos.lon], { animate: true, duration: .5 });
    guideTick(false);
    const form = overlay && overlay.querySelector(".pl-form [data-pl='use-pos']"); if (form) form.hidden = false;
  }
  function drawUser() {
    if (!layers || !userPos) return;
    const L = window.L; layers.me.clearLayers();
    L.circle([userPos.lat, userPos.lon], { radius: Math.max(8, userPos.acc), color: "#3b82f6", weight: 1, fillColor: "#3b82f6", fillOpacity: .14, interactive: false }).addTo(layers.me);
    L.marker([userPos.lat, userPos.lon], { icon: L.divIcon({ className: "pl-me-wrap", html: '<div class="pl-me"><i></i></div>', iconSize: [22, 22], iconAnchor: [11, 11] }), interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(layers.me);
  }

  /* Guidage : tracé de l'utilisateur vers la prochaine étape, recalculé en cas de détour. */
  const arrived = new Set();
  /* Prochaine étape à rejoindre : la première non terminée et pas encore atteinte (arrivée = à moins de 60 m, dès 10 min avant le début). */
  function pickTarget() {
    const now = nowDate(), evs = dayEvents(todayISO()).filter(e => e.geo && e.start != null);
    for (const e of evs) {
      const f = C.atTime(e.date, e.end); if (!f || f <= now) continue;
      const key = e.date + "|" + e.id;
      if (userPos && !arrived.has(key)) {
        const s = C.atTime(e.date, e.start);
        if (s.getTime() - 10 * 60000 <= now.getTime() && C.haversineM(userPos, e.geo) <= ARRIVE_M) arrived.add(key);
      }
      if (arrived.has(key)) continue;
      return e;
    }
    return null;
  }
  async function guideTick(force) {
    if (!overlay || !map || !userPos || watchId == null) return;
    if (sel !== todayISO()) { if (guide) { guide = null; layers.guide.clearLayers(); } return; }
    const target = pickTarget();
    if (!target) { if (guide) { guide = null; layers.guide.clearLayers(); lastNowSig = ""; } return; }
    const nowMs = Date.now();
    if (!guide || guide.targetId !== target.id || guide.mode !== mode) {
      const leg = planned.legs.find(l => l.toId === target.id);
      const tol = Math.max(60, Math.min(200, userPos.acc * 1.5));
      if (leg && C.distanceToPolylineM(userPos, leg.coords).distance <= tol) { setGuide({ targetId: target.id, mode, coords: leg.coords, distance: leg.distance, duration: leg.duration, approx: leg.approx, fromPlan: true }, target); watcher.reset(); }
      else await rerouteTo(target, false);
      return;
    }
    if (force) return;
    if (watcher.update(userPos, userPos.acc, guide.coords, nowMs)) await rerouteTo(target, true);
  }
  function setGuide(g, target) {
    guide = g;
    if (!layers) return;
    const L = window.L; layers.guide.clearLayers();
    L.polyline(g.coords, { color: "#0b1020", weight: 11, opacity: .55, lineCap: "round", lineJoin: "round" }).addTo(layers.guide);
    L.polyline(g.coords, { color: g.fromPlan ? "#ffd166" : "#3b82f6", weight: 6, opacity: 1, dashArray: g.fromPlan ? null : "1 11", lineCap: "round", lineJoin: "round" }).addTo(layers.guide);
    if (target) g.title = target.title;
    setGps(gpsState, gpsMsg);
    lastNowSig = ""; updateNow();
  }
  async function rerouteTo(target, announce) {
    if (guideBusy || !userPos || !target.geo) return;
    guideBusy = true;
    try {
      const origin = { lat: userPos.lat, lon: userPos.lon };
      const r = await C.fetchRoute((u, o) => fetch(u, o), mode, origin, target.geo);
      if (!overlay || !map) return;
      watcher.markRerouted(Date.now());
      setGuide({ targetId: target.id, mode, coords: [[origin.lat, origin.lon], ...r.coords.slice(1)], distance: r.distance, duration: r.duration, approx: r.approx, fromPlan: false }, target);
      if (announce) api.toast(t("rerouted"));
    } finally { guideBusy = false; }
  }

  /* ---------- Événements ---------- */
  const pendingDelete = new Map();
  function onOverlayClick(e) {
    const el = e.target.closest("[data-pl]"); if (!el || !overlay || !overlay.contains(el)) return;
    handle(el.dataset.pl, el, e);
  }
  function handle(name, el, e) {
    switch (name) {
      case "close": closeDay(); break;
      case "prev": gotoDay(-1); break;
      case "next": gotoDay(1); break;
      case "add": openForm(null, sel); break;
      case "edit": openForm(el.dataset.id); break;
      case "form-close": closeForm(); break;
      case "swatch": {
        const form = el.closest(".pl-form"); form.elements.color.value = el.dataset.color;
        form.querySelectorAll(".pl-swatch").forEach(s => s.classList.toggle("is-on", s === el)); break;
      }
      case "geocode": formGeocode(el.closest(".pl-form")); break;
      case "use-pos": if (userPos) { const f = el.closest(".pl-form"); f.elements.lat.value = userPos.lat.toFixed(6); f.elements.lon.value = userPos.lon.toFixed(6); } break;
      case "del": confirmDelete(el); break;
      case "tab": tab = el.dataset.tab; renderOverlay(); if (tab === "route") setTimeout(() => { map && map.invalidateSize(); fitView(); }, 80); break;
      case "mode":
        if (mode !== el.dataset.mode) { mode = el.dataset.mode; store(PREF_MODE, mode); guide = null; if (layers) layers.guide.clearLayers(); syncModeButtons(); lastNowSig = ""; computePlanned(true); }
        break;
      case "locate": if (watchId != null) stopTracking(true); else startTracking(true); break;
      case "fit": follow = false; fitView(); break;
      case "recalc": guide = null; if (layers) layers.guide.clearLayers(); routeCache.clear(); computePlanned(true); break;
      default: break;
    }
  }
  function confirmDelete(el) {
    const id = el.dataset.id;
    if (pendingDelete.has(id)) {
      clearTimeout(pendingDelete.get(id)); pendingDelete.delete(id);
      api.remove(id);
      closeForm();
      refreshAll();
      return;
    }
    const label = el.innerHTML;
    el.classList.add("is-confirm"); el.textContent = t("confirmDel");
    pendingDelete.set(id, setTimeout(() => { pendingDelete.delete(id); if (el.isConnected) { el.classList.remove("is-confirm"); el.innerHTML = label; } }, 3200));
  }
  function gotoDay(delta) {
    const next = C.addDays(sel, delta); sel = next;
    guide = null; if (layers) layers.guide.clearLayers();
    renderOverlay();
  }

  /* ---------- API publique ---------- */
  function onRootClick(e) {
    const el = e.target.closest("[data-pl]"); if (!el || !root.contains(el)) return;
    const name = el.dataset.pl;
    if (name === "day") { openDay(el.dataset.iso, el.dataset.id); }
    else if (name === "go-today") { sel = todayISO(); renderPanel(); scrollStripTo(root, sel, true); }
    else if (name === "add") { if (!trip()) { api.toast(t("noTrip"), "error"); return; } openDay(sel || todayISO()); openForm(null, sel || todayISO()); }
  }
  function mount(panelRoot) {
    root = panelRoot;
    root.addEventListener("click", onRootClick);
  }
  function show() { renderPanel(); startTicker(); requestAnimationFrame(() => scrollStripTo(root, sel || todayISO(), false)); }
  function refreshAll() {
    if (root && root.closest(".sheet-body")) renderPanel();
    if (overlay) { renderOverlay(); }
  }
  function refresh() { if ((root && root.closest(".sheet-body")) || overlay) refreshAll(); }
  return { mount, show, refresh, openDay, closeDay, isOpen: () => !!overlay, state: () => ({ sel, mode, tracking: watchId != null, guide: guide && { targetId: guide.targetId, fromPlan: guide.fromPlan }, userPos }) };
}
