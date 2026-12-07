/* PEPPER · Calendrier & planning — logique pure (sans DOM), testée par tests/planner.test.mjs */

export const pad = n => String(n).padStart(2, "0");

/* ---------- Dates & heures ---------- */
export function parseTime(value) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(value == null ? "" : value).trim());
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2]);
  return h > 23 || mi > 59 ? null : h * 60 + mi;
}
export function fmtTime(minutes) {
  if (minutes == null || !Number.isFinite(minutes)) return "";
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
}
export function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
export function parseISO(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d : null;
}
export function addDays(iso, n) { const d = parseISO(iso); if (!d) return iso; d.setDate(d.getDate() + n); return isoDate(d); }
export function daysBetween(a, b) {
  const x = parseISO(a), y = parseISO(b);
  if (!x || !y) return 0;
  return Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 864e5);
}
export function atTime(iso, minutes) {
  const d = parseISO(iso);
  if (!d) return null;
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

/* ---------- Catégories & couleurs ---------- */
export const CATEGORY_COLORS = {
  Culture: "#b392f0", Architecture: "#f2b45f", Nature: "#5fd38d", Restaurant: "#ef6b61",
  Sortie: "#5aa9ff", Shopping: "#f08ac4", Transport: "#4fd1c5", Autre: "#aab0bd"
};
export const CATEGORIES = Object.keys(CATEGORY_COLORS);
export const COLOR_CHOICES = ["#ef6b61", "#f2a66f", "#f2b45f", "#5fd38d", "#4fd1c5", "#5aa9ff", "#b392f0", "#f08ac4"];
export function validColor(value) { return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value).toLowerCase() : ""; }
export function activityColor(a) { return validColor(a && a.color) || CATEGORY_COLORS[a && a.category] || CATEGORY_COLORS.Autre; }

/* ---------- Événements ---------- */
export function validGeo(geo) {
  if (!geo) return null;
  const lat = Number(geo.lat), lon = Number(geo.lon);
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0) ? { lat, lon } : null;
}
/* Fin de l'événement : heure de fin saisie, sinon début + durée, sinon 1 h (affichage seulement). */
export function toEvent(a) {
  const start = parseTime(a.startTime);
  let end = parseTime(a.endTime), estimated = false;
  if (start != null) {
    if (end == null || end <= start) {
      const dur = Number(a.duration) > 0 ? Number(a.duration) : 60;
      end = Math.min(1439, start + dur);
      estimated = !(Number(a.duration) > 0);
    }
  } else end = null;
  return {
    id: a.id, title: a.name || "", date: a.date || "", start, end, estimated,
    place: a.address || "", geo: validGeo(a.geo), color: activityColor(a), category: a.category || "Autre",
    description: a.description || "", raw: a
  };
}
export function compareEvents(x, y) {
  if (x.date !== y.date) return x.date < y.date ? -1 : 1;
  if (x.start == null && y.start != null) return 1;
  if (x.start != null && y.start == null) return -1;
  if (x.start !== y.start) return x.start - y.start;
  return String(x.title).localeCompare(String(y.title));
}
export function allEvents(activities) {
  return (activities || []).filter(a => a && a.date && parseISO(a.date)).map(toEvent).sort(compareEvents);
}
export function eventsForDay(activities, iso) { return allEvents(activities).filter(e => e.date === iso); }
export function overlappingIds(events) {
  const ids = new Set(), timed = events.filter(e => e.start != null && e.end != null);
  for (let i = 0; i < timed.length; i++) for (let j = i + 1; j < timed.length; j++) {
    if (timed[i].start < timed[j].end && timed[j].start < timed[i].end) { ids.add(timed[i].id); ids.add(timed[j].id); }
  }
  return ids;
}

/* ---------- Bandeau horizontal des jours ---------- */
export function stripRange(trip, todayISO, activities, opts) {
  const maxDays = (opts && opts.maxDays) || 120, minDays = (opts && opts.minDays) || 7;
  const dates = [];
  if (trip && parseISO(trip.startDate)) dates.push(trip.startDate);
  if (trip && parseISO(trip.endDate)) dates.push(trip.endDate);
  for (const a of activities || []) if (a && parseISO(a.date)) dates.push(a.date);
  let from, to;
  if (dates.length) { dates.sort(); from = dates[0]; to = dates[dates.length - 1]; }
  else { from = todayISO; to = addDays(todayISO, minDays - 1); }
  if (daysBetween(from, to) + 1 < minDays) to = addDays(from, minDays - 1);
  if (daysBetween(from, to) + 1 > maxDays) {
    /* Voyage très long : on garde une fenêtre autour d'aujourd'hui (ou du début si aujourd'hui est hors voyage). */
    const anchor = todayISO >= from && todayISO <= to ? todayISO : from;
    const back = addDays(anchor, -7);
    from = back > from ? back : from;
    const cap = addDays(from, maxDays - 1);
    to = cap < to ? cap : to;
  }
  return { from, to };
}
export function buildStrip(trip, todayISO, activities) {
  const { from, to } = stripRange(trip, todayISO, activities);
  const byDay = new Map();
  for (const e of allEvents(activities)) { if (!byDay.has(e.date)) byDay.set(e.date, []); byDay.get(e.date).push(e); }
  const out = [], n = daysBetween(from, to) + 1;
  const inTripFrom = trip && parseISO(trip.startDate) ? trip.startDate : null, inTripTo = trip && parseISO(trip.endDate) ? trip.endDate : inTripFrom;
  for (let i = 0; i < n; i++) {
    const iso = addDays(from, i), events = byDay.get(iso) || [];
    out.push({
      iso, isToday: iso === todayISO, events,
      inTrip: !inTripFrom || (iso >= inTripFrom && iso <= inTripTo),
      dots: events.slice(0, 4).map(e => e.color), extra: Math.max(0, events.length - 4)
    });
  }
  return out;
}
export function defaultSelectedDay(strip, todayISO) {
  if (!strip.length) return todayISO;
  if (strip.some(d => d.iso === todayISO)) return todayISO;
  const withEvents = strip.find(d => d.events.length && d.iso > todayISO) || strip.find(d => d.events.length);
  return (withEvents || strip[0]).iso;
}

/* ---------- « En cours » / compte à rebours ---------- */
export function nowInfo(activities, now) {
  const timed = allEvents(activities).filter(e => e.start != null);
  let current = null, next = null;
  for (const e of timed) {
    const s = atTime(e.date, e.start), f = atTime(e.date, e.end);
    if (!s || !f) continue;
    if (s <= now && now < f) current = { event: e, startAt: s, endAt: f, msLeft: f - now };
    else if (s > now && !next) next = { event: e, startAt: s, msToStart: s - now };
  }
  return { current, next };
}
export function fmtCountdown(ms, lang) {
  const en = lang === "en";
  let s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  if (d) return d + (en ? " d " : " j ") + pad(h) + " h " + pad(m) + " min";
  if (h) return h + " h " + pad(m) + " min " + pad(s) + " s";
  if (m) return m + " min " + pad(s) + " s";
  return s + " s";
}
export function fmtDuration(seconds, lang) {
  const min = Math.max(1, Math.round(seconds / 60));
  if (min < 60) return min + " min";
  const h = Math.floor(min / 60), m = min % 60;
  return h + " h" + (m ? " " + pad(m) : "");
}
export function fmtDistance(meters, lang) {
  if (meters < 950) return Math.max(10, Math.round(meters / 10) * 10) + " m";
  const km = meters / 1000, txt = (km < 10 ? km.toFixed(1) : String(Math.round(km)));
  return (lang === "en" ? txt : txt.replace(".", ",")) + " km";
}

/* ---------- Géométrie ---------- */
const R = 6371008.8;
const rad = x => x * Math.PI / 180;
export function haversineM(a, b) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
/* Distance (m) d'un point à un segment, projection locale équirectangulaire. */
export function pointToSegmentM(p, a, b) {
  const k = Math.cos(rad(p.lat)), X = q => rad(q[1] === undefined ? q.lon : q[1]) * k * R, Y = q => rad(q[0] === undefined ? q.lat : q[0]) * R;
  const px = X(p), py = Y(p), ax = X(a), ay = Y(a), bx = X(b), by = Y(b);
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
/* coords : [[lat, lon], …]. Renvoie {distance, index} (index = segment le plus proche). */
export function distanceToPolylineM(p, coords) {
  if (!coords || !coords.length) return { distance: Infinity, index: -1 };
  if (coords.length === 1) return { distance: haversineM(p, { lat: coords[0][0], lon: coords[0][1] }), index: 0 };
  let best = Infinity, idx = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const d = pointToSegmentM(p, coords[i], coords[i + 1]);
    if (d < best) { best = d; idx = i; }
  }
  return { distance: best, index: idx };
}
export function polylineLengthM(coords) {
  let sum = 0;
  for (let i = 0; i < coords.length - 1; i++) sum += haversineM({ lat: coords[i][0], lon: coords[i][1] }, { lat: coords[i + 1][0], lon: coords[i + 1][1] });
  return sum;
}
/* Longueur restante du tracé à partir du segment le plus proche de l'utilisateur. */
export function remainingAlongM(coords, p) {
  const { index, distance } = distanceToPolylineM(p, coords);
  if (index < 0) return 0;
  let sum = polylineLengthM(coords.slice(index + 1));
  const next = coords[index + 1] || coords[index];
  sum += haversineM(p, { lat: next[0], lon: next[1] });
  return Number.isFinite(distance) ? sum : 0;
}

/* ---------- Détection d'écart (détour) ---------- */
export function createDetourWatcher(opts) {
  const base = (opts && opts.thresholdM) || 60, need = (opts && opts.minFixes) || 2, cooldown = (opts && opts.cooldownMs) || 20000;
  let off = 0, last = -Infinity;
  return {
    reset() { off = 0; },
    markRerouted(now) { last = now; off = 0; },
    /* Renvoie true quand il faut recalculer l'itinéraire. */
    update(point, accuracy, polyline, now) {
      if (!polyline || polyline.length < 2) { off = 0; return false; }
      if (accuracy > 150) return false;
      const tolerance = Math.max(base, Math.min(200, (accuracy || 0) * 1.5));
      const { distance } = distanceToPolylineM(point, polyline);
      if (distance > tolerance) off++; else off = 0;
      if (off >= need && now - last >= cooldown) { off = 0; last = now; return true; }
      return false;
    }
  };
}

/* ---------- Itinéraires (OSRM) ---------- */
export const ROUTE_PROFILES = {
  walk: { speed: 1.35, bases: ["https://routing.openstreetmap.de/routed-foot/route/v1/driving/"] },
  bike: { speed: 4.4, bases: ["https://routing.openstreetmap.de/routed-bike/route/v1/driving/"] },
  car: { speed: 9, bases: ["https://routing.openstreetmap.de/routed-car/route/v1/driving/", "https://router.project-osrm.org/route/v1/driving/"] }
};
export function osrmUrl(base, points) {
  return base + points.map(p => Number(p.lon).toFixed(6) + "," + Number(p.lat).toFixed(6)).join(";") + "?overview=full&geometries=geojson&steps=false&alternatives=false";
}
export function parseOsrm(json) {
  if (!json || json.code !== "Ok" || !Array.isArray(json.routes) || !json.routes.length) return null;
  const r = json.routes[0], line = r.geometry && r.geometry.coordinates;
  if (!Array.isArray(line) || line.length < 2) return null;
  return { coords: line.map(c => [c[1], c[0]]), distance: Number(r.distance) || 0, duration: Number(r.duration) || 0, approx: false };
}
export function straightRoute(a, b, profile) {
  const p = ROUTE_PROFILES[profile] || ROUTE_PROFILES.walk, d = haversineM(a, b) * 1.3;
  return { coords: [[a.lat, a.lon], [b.lat, b.lon]], distance: d, duration: d / p.speed, approx: true };
}
/* fetchRoute essaie OSRM (serveurs successifs) puis retombe sur une estimation à vol d'oiseau. */
export async function fetchRoute(fetchImpl, profile, a, b, opts) {
  const p = ROUTE_PROFILES[profile] || ROUTE_PROFILES.walk, timeoutMs = (opts && opts.timeoutMs) || 9000;
  for (const base of p.bases) {
    try {
      const res = await fetchImpl(osrmUrl(base, [a, b]), { signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined });
      if (!res.ok) continue;
      const route = parseOsrm(await res.json());
      if (route) return route;
    } catch (e) { /* serveur suivant */ }
  }
  return straightRoute(a, b, profile);
}

/* ---------- Saisie d'une activité ---------- */
export function parseCoord(value, kind) {
  const n = Number(String(value == null ? "" : value).trim().replace(",", "."));
  if (String(value == null ? "" : value).trim() === "" || !Number.isFinite(n)) return null;
  return Math.abs(n) <= (kind === "lat" ? 90 : 180) ? n : null;
}
export function validateEventInput(d) {
  const errors = {};
  const title = String(d.title || "").trim();
  if (!title) errors.title = "title";
  if (!parseISO(d.date)) errors.date = "date";
  const s = String(d.start || "").trim(), e = String(d.end || "").trim();
  const start = s ? parseTime(s) : null, end = e ? parseTime(e) : null;
  if (s && start == null) errors.start = "time";
  if (e && end == null) errors.end = "time";
  if (e && !s) errors.start = errors.start || "needStart";
  if (start != null && end != null && end <= start) errors.end = "endAfterStart";
  const latRaw = String(d.lat == null ? "" : d.lat).trim(), lonRaw = String(d.lon == null ? "" : d.lon).trim();
  let geo = null;
  if (latRaw || lonRaw) {
    const lat = parseCoord(latRaw, "lat"), lon = parseCoord(lonRaw, "lon");
    if (lat == null || lon == null) errors.geo = "geo"; else geo = { lat, lon };
  }
  return {
    ok: !Object.keys(errors).length, errors,
    clean: { title, date: d.date, start, end, place: String(d.place || "").trim(), geo, description: String(d.description || "").trim(), category: CATEGORIES.includes(d.category) ? d.category : "Autre", color: validColor(d.color) }
  };
}
