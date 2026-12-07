import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const ui = readFileSync(new URL("../ui.css", import.meta.url), "utf8");
const serviceWorker = readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");
const manifest = JSON.parse(readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"));

test("la navigation mobile utilise une barre de rubriques et masque les cartes flottantes", () => {
  assert.match(index, /<nav class="mobile-dock" aria-label="Informations du voyage">/);
  for (const id of ["trip-itinerary", "trip-accommodation", "trip-transport", "trip-citytransit", "trip-weather", "trip-essentials", "assistant-panel"]) {
    assert.ok(index.includes('data-panel="' + id + '"'), "Rubrique mobile absente : " + id);
  }
  assert.match(index, /class="mobile-route-plus" data-action="route-planner"/);
  assert.match(ui, /#hub-cards,#hub-dots\{display:none!important\}/);
  assert.match(ui, /\.mobile-dock\{display:flex;justify-content:flex-start/);
  assert.match(ui, /\.desktop-hub-toggle\{display:none!important\}/);
});

test("les informations météo, logement, activités et transports ont chacune leur panneau complet", () => {
  for (const id of [
    "trip-accommodation",
    "trip-citytransit",
    "trip-transport",
    "trip-weather",
    "trip-itinerary",
    "assistant-panel"
  ]) {
    assert.ok(app.includes('"' + id + '":'), "Métadonnées de panneau absentes : " + id);
  }
  for (const cardType of ["stay", "transit", "trans", "weather", "acts"]) {
    assert.ok(app.includes('hubCard("' + cardType + '"'), "Carte mobile absente : " + cardType);
  }
  assert.ok(app.includes('class="hub-card hub-jalap"'), "Carte JALAP absente.");
  assert.match(ui, /\.map-hub \.hub-card \.hub-body\s*\{[\s\S]*?overflow-y:auto/);
});

test("les cartes activités et météo ne masquent plus leurs données secondaires sur mobile", () => {
  assert.match(ui, /\.map-hub \.hub-acts \.hub-act:nth-of-type\(n\+3\),\s*\.map-hub \.hub-acts \.hub-act-detail\{display:block!important\}/);
  assert.match(ui, /\.map-hub \.hub-weather \.hub-weather-now small:nth-of-type\(n\+3\)\{display:block\}/);
  assert.match(ui, /\.map-hub \.hub-transit-list li:nth-child\(3\)\{display:grid!important\}/);
  assert.match(ui, /\.map-hub \.maplibregl-ctrl-bottom-left\{\s*display:block;[\s\S]*?bottom:calc\(82px \+ var\(--card-h\)/);
  assert.doesNotMatch(ui, /\.map-hub \.maplibregl-ctrl-bottom-left\{display:none\}/);
});

test("les panneaux, formulaires et réglages restent utilisables au toucher", () => {
  assert.match(ui, /\.sheet-body \.assistant-panel \.ai-form\s*\{[\s\S]*?position:sticky/);
  assert.match(ui, /\.sheet-body \.assistant-panel \.chat-actions\{display:grid;grid-template-columns:1fr/);
  assert.match(ui, /\.modal-actions\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(ui, /\.settings-tabs\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
});


test("le planificateur prépare Google Maps pour les quatre modes et Waze pour la voiture", () => {
  for (const mode of ["driving", "walking", "transit", "bicycling"]) assert.ok(app.includes('value="' + mode + '"'));
  assert.ok(app.includes("https://www.google.com/maps/dir/?"));
  assert.ok(app.includes("https://waze.com/ul?ll="));
  assert.ok(app.includes("const to=await geocode(destination)"));
  assert.ok(app.includes('travelmode:mode==="driving"?"driving":mode==="walking"?"walking":"bicycling"'));
  assert.ok(app.includes('if(n==="route-planner")'));
  assert.ok(app.includes('if(fid==="route-planner-form")'));
  assert.ok(app.includes('$$(".jalap-map-pin.is-selected").forEach'));
  assert.ok(app.includes('$$(".is-map-selected").forEach'));
  assert.ok(app.includes('$(".activity-row").find'));
  assert.ok(app.includes('https://routing.openstreetmap.de/routed-bike/route/v1/driving/'));
  assert.ok(app.includes('https://routing.openstreetmap.de/routed-foot/route/v1/driving/'));
});

test("le cache du site est renouvelé pour charger la nouvelle interface mobile", () => {
  assert.match(serviceWorker, /const CACHE = "pepper-static-v58"/);
});


test("l’installation PEPPER utilise son URL propre et ses icônes iPhone", () => {
  assert.equal(manifest.start_url, "/PEPPER/");
  assert.equal(manifest.scope, "/PEPPER/");
  assert.match(index, /href="https:\/\/sopp24\.github\.io\/PEPPER\/assets\/pepper-favicon\.svg(?:\?[^"]*)?"/);
  assert.match(index, /rel="apple-touch-icon"[^>]+href="https:\/\/sopp24\.github\.io\/PEPPER\/assets\/apple-touch-icon\.png/);
  assert.doesNotMatch(index, /sopp-home-float|sopp24\.github\.io\/SOPP-agents|from=sopp-agents/i);
});
