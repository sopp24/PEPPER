import test from "node:test";
import assert from "node:assert/strict";
import {
  parseTime, fmtTime, addDays, daysBetween, toEvent, allEvents, eventsForDay, overlappingIds,
  stripRange, buildStrip, defaultSelectedDay, nowInfo, fmtCountdown, fmtDuration, fmtDistance,
  haversineM, distanceToPolylineM, remainingAlongM, createDetourWatcher, osrmUrl, parseOsrm,
  fetchRoute, straightRoute, validateEventInput, activityColor
} from "../lib/planner-core.mjs";

const acts = [
  { id: "a", name: "Louvre", date: "2027-03-02", startTime: "10:00", endTime: "12:30", category: "Culture", address: "Rue de Rivoli", geo: { lat: 48.8606, lon: 2.3376 } },
  { id: "b", name: "Déjeuner", date: "2027-03-02", startTime: "12:00", duration: 60, category: "Restaurant" },
  { id: "c", name: "Tour Eiffel", date: "2027-03-02", startTime: "18:00", duration: 90, color: "#5aa9ff", geo: { lat: 48.8584, lon: 2.2945 } },
  { id: "d", name: "Flânerie", date: "2027-03-02", category: "Sortie" },
  { id: "e", name: "Panthéon", date: "2027-03-03", startTime: "09:30" },
  { id: "x", name: "Sans date", startTime: "09:00" }
];

test("heures et dates", () => {
  assert.equal(parseTime("09:05"), 545);
  assert.equal(parseTime("24:00"), null);
  assert.equal(parseTime(""), null);
  assert.equal(fmtTime(545), "09:05");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(daysBetween("2027-03-27", "2027-03-29"), 2);
});

test("événements : fin calculée, tri chronologique, activités sans date ignorées", () => {
  const e = toEvent(acts[0]);
  assert.equal(e.start, 600); assert.equal(e.end, 750); assert.equal(e.estimated, false);
  assert.equal(toEvent(acts[1]).end, 780);
  const free = toEvent({ id: "z", name: "x", date: "2027-03-02", startTime: "10:00" });
  assert.equal(free.end, 660); assert.equal(free.estimated, true);
  const day = eventsForDay(acts, "2027-03-02").map(x => x.id);
  assert.deepEqual(day, ["a", "b", "c", "d"]);
  assert.equal(allEvents(acts).length, 5);
});

test("chevauchements et couleurs", () => {
  const ids = overlappingIds(eventsForDay(acts, "2027-03-02"));
  assert.deepEqual([...ids].sort(), ["a", "b"]);
  assert.equal(activityColor(acts[0]), "#b392f0");
  assert.equal(activityColor(acts[2]), "#5aa9ff");
  assert.equal(activityColor({ color: "rouge", category: "Restaurant" }), "#ef6b61");
});

test("bandeau des jours : plage du voyage, aujourd'hui, pastilles", () => {
  const trip = { startDate: "2027-03-01", endDate: "2027-03-04" };
  const r = stripRange(trip, "2027-03-02", acts);
  assert.equal(r.from, "2027-03-01"); assert.ok(daysBetween(r.from, r.to) >= 6);
  const strip = buildStrip(trip, "2027-03-02", acts);
  const d2 = strip.find(d => d.iso === "2027-03-02");
  assert.equal(d2.isToday, true); assert.equal(d2.events.length, 4); assert.equal(d2.dots.length, 4);
  assert.equal(defaultSelectedDay(strip, "2027-03-02"), "2027-03-02");
  assert.equal(defaultSelectedDay(strip, "2030-01-01"), "2027-03-02");
  const longTrip = stripRange({ startDate: "2027-01-01", endDate: "2027-12-31" }, "2027-06-15", []);
  assert.ok(daysBetween(longTrip.from, longTrip.to) + 1 <= 120);
  assert.ok(longTrip.from <= "2027-06-15" && longTrip.to >= "2027-06-15");
  assert.equal(stripRange(null, "2027-03-02", []).from, "2027-03-02");
});

test("en cours / prochain / compte à rebours", () => {
  const at = (iso, h, m) => new Date(iso + "T" + String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":00");
  let n = nowInfo(acts, at("2027-03-02", 10, 30));
  assert.equal(n.current.event.id, "a"); assert.equal(n.next.event.id, "b");
  assert.equal(n.current.msLeft, 120 * 60000);
  n = nowInfo(acts, at("2027-03-02", 14, 0));
  assert.equal(n.current, null); assert.equal(n.next.event.id, "c"); assert.equal(n.next.msToStart, 4 * 3600000);
  n = nowInfo(acts, at("2027-03-02", 20, 0));
  assert.equal(n.next.event.id, "e");
  assert.equal(nowInfo(acts, at("2027-03-05", 8, 0)).next, null);
  assert.equal(fmtCountdown(4 * 3600000 + 5000, "fr"), "4 h 00 min 05 s");
  assert.equal(fmtCountdown(75000, "fr"), "1 min 15 s");
  assert.equal(fmtCountdown(30000, "fr"), "30 s");
  assert.equal(fmtCountdown(2 * 86400000 + 3 * 3600000, "fr"), "2 j 03 h 00 min");
  assert.equal(fmtDuration(780), "13 min"); assert.equal(fmtDuration(3900), "1 h 05");
  assert.equal(fmtDistance(850, "fr"), "850 m"); assert.equal(fmtDistance(1234, "fr"), "1,2 km"); assert.equal(fmtDistance(1234, "en"), "1.2 km");
});

test("géométrie : distance au tracé et détection de détour", () => {
  const eiffel = { lat: 48.8584, lon: 2.2945 }, louvre = { lat: 48.8606, lon: 2.3376 };
  const d = haversineM(eiffel, louvre);
  assert.ok(d > 3000 && d < 3300, "distance Eiffel-Louvre ≈ 3,2 km : " + d);
  const line = [[48.8584, 2.2945], [48.8584, 2.3000], [48.8584, 2.3100]];
  assert.ok(distanceToPolylineM({ lat: 48.8584, lon: 2.3050 }, line).distance < 1);
  const off = distanceToPolylineM({ lat: 48.8620, lon: 2.3050 }, line);
  assert.ok(off.distance > 380 && off.distance < 420, "≈ 400 m : " + off.distance);
  const remain = remainingAlongM(line, { lat: 48.8584, lon: 2.3000 });
  assert.ok(remain > 600 && remain < 760, "≈ 700 m restants : " + remain);

  const w = createDetourWatcher({ thresholdM: 60, minFixes: 2, cooldownMs: 20000 });
  const on = { lat: 48.8584, lon: 2.3050 }, away = { lat: 48.8620, lon: 2.3050 };
  assert.equal(w.update(on, 10, line, 0), false);
  assert.equal(w.update(away, 10, line, 1000), false, "un seul point hors tracé ne suffit pas");
  assert.equal(w.update(away, 10, line, 2000), true, "deux points consécutifs déclenchent le recalcul");
  assert.equal(w.update(away, 10, line, 3000), false);
  assert.equal(w.update(away, 10, line, 4000), false, "délai de 20 s entre deux recalculs");
  assert.equal(w.update(away, 10, line, 30000), true, "toujours hors tracé après le délai : nouveau recalcul");
  assert.equal(w.update(away, 10, line, 31000), false);
  assert.equal(w.update(away, 400, line, 99000), false, "précision GPS trop mauvaise : ignoré");
  assert.equal(w.update(away, 10, null, 99000), false, "pas de tracé : rien à comparer");
});

test("OSRM : URL, lecture et repli", async () => {
  const a = { lat: 48.8584, lon: 2.2945 }, b = { lat: 48.8606, lon: 2.3376 };
  const url = osrmUrl("https://routing.openstreetmap.de/routed-foot/route/v1/driving/", [a, b]);
  assert.ok(url.startsWith("https://routing.openstreetmap.de/routed-foot/route/v1/driving/2.294500,48.858400;2.337600,48.860600?"));
  const ok = { code: "Ok", routes: [{ distance: 4100, duration: 3000, geometry: { coordinates: [[2.2945, 48.8584], [2.3376, 48.8606]] } }] };
  const parsed = parseOsrm(ok);
  assert.deepEqual(parsed.coords[0], [48.8584, 2.2945]); assert.equal(parsed.distance, 4100);
  assert.equal(parseOsrm({ code: "NoRoute" }), null);
  const calls = [];
  const route = await fetchRoute(async u => { calls.push(u); return { ok: true, json: async () => ok }; }, "walk", a, b);
  assert.equal(route.approx, false); assert.equal(calls.length, 1);
  const car = [];
  const fb = await fetchRoute(async u => { car.push(u); if (car.length === 1) throw new Error("réseau"); return { ok: true, json: async () => ok }; }, "car", a, b);
  assert.equal(fb.approx, false); assert.ok(car[1].startsWith("https://router.project-osrm.org/"));
  const none = await fetchRoute(async () => { throw new Error("hors ligne"); }, "walk", a, b);
  assert.equal(none.approx, true); assert.ok(none.distance > haversineM(a, b)); assert.ok(straightRoute(a, b, "car").duration < none.duration);
});

test("formulaire : validation et nettoyage", () => {
  const good = validateEventInput({ title: " Musée ", date: "2027-03-02", start: "10:00", end: "11:30", place: "Rue X", lat: "48,8606", lon: "2.3376", description: "x", category: "Culture", color: "#5AA9FF" });
  assert.equal(good.ok, true);
  assert.deepEqual(good.clean.geo, { lat: 48.8606, lon: 2.3376 });
  assert.equal(good.clean.title, "Musée"); assert.equal(good.clean.start, 600); assert.equal(good.clean.end, 690); assert.equal(good.clean.color, "#5aa9ff");
  assert.equal(validateEventInput({ title: "", date: "2027-03-02" }).errors.title, "title");
  assert.equal(validateEventInput({ title: "a", date: "2027-13-40" }).errors.date, "date");
  assert.equal(validateEventInput({ title: "a", date: "2027-03-02", start: "11:00", end: "10:00" }).errors.end, "endAfterStart");
  assert.equal(validateEventInput({ title: "a", date: "2027-03-02", end: "10:00" }).errors.start, "needStart");
  assert.equal(validateEventInput({ title: "a", date: "2027-03-02", lat: "95", lon: "2" }).errors.geo, "geo");
  assert.equal(validateEventInput({ title: "a", date: "2027-03-02", lat: "48.8" }).errors.geo, "geo");
  assert.equal(validateEventInput({ title: "a", date: "2027-03-02", category: "Inconnue" }).clean.category, "Autre");
});

import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("la section « Essentiels » est remplacée par le calendrier & planning", () => {
  const index = read("index.html"), app = read("app.js");
  assert.doesNotMatch(index, /id="trip-essentials"|data-panel="trip-essentials"|<small>Essentiels<\/small>/);
  assert.match(index, /<section class="panel planner-panel" id="trip-calendar"/);
  assert.match(index, /data-action="open-sheet" data-panel="trip-calendar"[\s\S]*?<small>Calendrier<\/small>/);
  assert.match(index, /href="\.\/planner\.css"/);
  assert.ok(app.includes('"trip-calendar":["🗓","Calendrier & planning"]'));
  assert.ok(app.includes('import("./lib/planner.mjs")'));
  assert.ok(app.includes('if(id==="trip-calendar")openPlannerPanel()'));
});

test("l'interface utilise Leaflet/OSM, OSRM et watchPosition ; les outils d'export sont conservés", () => {
  const ui = read("lib/planner.mjs"), core = read("lib/planner-core.mjs"), index = read("index.html");
  assert.ok(ui.includes("navigator.geolocation.watchPosition"));
  assert.ok(ui.includes("https://tile.openstreetmap.org/{z}/{x}/{y}.png"));
  assert.ok(ui.includes("./assets/vendor/leaflet/leaflet.js"));
  assert.ok(core.includes("https://routing.openstreetmap.de/routed-foot/route/v1/driving/"));
  assert.ok(core.includes("https://router.project-osrm.org/route/v1/driving/"));
  for (const action of ["export-ics", "export-json", "import-json", "copy-trip-context"]) assert.ok(ui.includes('data-action="' + action + '"'), action);
  assert.doesNotMatch(index, /id="trip-essentials"/);
});

test("Leaflet est servi localement (hors ligne) et listé dans le service worker", () => {
  const sw = read("service-worker.js");
  for (const f of ["planner.css", "lib/planner.mjs", "lib/planner-core.mjs", "assets/vendor/leaflet/leaflet.js", "assets/vendor/leaflet/leaflet.css"]) {
    assert.ok(sw.includes('"./' + f + '"'), f);
    assert.ok(readFileSync(new URL("../" + f, import.meta.url)).length > 100, f);
  }
});

test("un seul fichier voyage (activités + calendrier + hôtel + trajets + billets) à l'import et à l'export", () => {
  const app = read("app.js"), ui = read("lib/planner.mjs"), index = read("index.html");
  assert.ok(app.includes('TRIP_FILE_FORMAT = "pepper-trip-file"') || app.includes('TRIP_FILE_FORMAT="pepper-trip-file"'));
  for (const sym of ["importTripData", "exportTripFile", "storeIncomingTickets", 'n==="export-trip-file"']) assert.ok(app.includes(sym), sym);
  assert.ok(app.includes("parsed.format===TRIP_FILE_FORMAT"));
  for (const action of ["import-activities", "export-trip-file"]) assert.ok(ui.includes('data-action="' + action + '"'), action);
  assert.match(index, /↑ Fichier voyage/);
});

test("« Nouveau voyage » permet de créer un voyage depuis un fichier JSON", () => {
  const app = read("app.js");
  for (const s of ['data-action="trip-from-file"', 'id="new-trip-file"', 'n==="trip-from-file"', 'e.target.id==="new-trip-file"', "importActivitiesFile(f,{newTrip:true})", "opts.newTrip?null:activeTrip()"]) assert.ok(app.includes(s), s);
});
