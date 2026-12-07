import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const index = read("index.html");
const manifest = JSON.parse(read("manifest.webmanifest"));
const app = read("app.js");
const styles = read("styles.css");
const ui = read("ui.css");

test("PEPPER garde son propre lien et déclare ses icônes iPhone", () => {
  assert.match(index, /rel="canonical" href="https:\/\/sopp24\.github\.io\/PEPPER\//);
  assert.match(index, /rel="apple-touch-icon"[^>]+https:\/\/sopp24\.github\.io\/PEPPER\/assets\/apple-touch-icon\.png/);
  assert.match(index, /pepper-20261207/);
  assert.doesNotMatch(index, /sopp-home-float|SOPP-agents\/sopp-home-float/);
  assert.equal(manifest.start_url, "/PEPPER/");
  assert.equal(manifest.scope, "/PEPPER/");
  assert.ok(manifest.icons.some((icon) => icon.src === "/PEPPER/assets/apple-touch-icon.png"));
});

test("JALAP utilise l’API Anthropic et une clé saisie dans PEPPER", () => {
  assert.match(app, /https:\/\/api\.anthropic\.com\/v1\/messages/);
  assert.match(app, /model:"claude-sonnet-5-5"/);
  assert.match(app, /anthropic-dangerous-direct-browser-access/);
  assert.match(app, /output_config:\{format:\{type:"json_schema"/);
  assert.match(app, /web_search_20250305/);
  assert.match(app, /name="key_'\+p\+'"/);
  assert.match(app, /api\.groq\.com\/openai\/v1\/chat\/completions/);
  assert.match(app, /function callAIStructured/);
  assert.match(app, /platform\.claude\.com\/settings\/keys/);
  assert.doesNotMatch(app, /callGeminiStructured|GEMINI_API_KEY_KEY/);
});

test("l’actualisation météo ne tourne qu’après un clic et enrichit les prévisions", () => {
  assert.match(app, /if\(n==="refresh-weather"\)\{animateWeatherRefresh\(el\)/);
  assert.match(app, /weatherRefreshTarget=button\?\.classList\.contains\("hub-refresh"\)\?"hub":"panel"/);
  assert.match(app, /weatherRefreshTarget==="panel"/);
  assert.match(app, /weatherRefreshTarget==="hub"/);
  assert.match(app, /hub-weather-stamp/);
  assert.match(app, /weather-metrics/);
  assert.match(app, /weather-hourly/);
  assert.match(app, /precipitation_probability_max/);
  assert.match(app, /sunrise,sunset/);
  assert.match(ui, /\.hub-refresh:hover\{transform:none!important\}/);
  assert.match(ui, /\.hub-refresh\.is-spinning/);
  assert.match(styles, /\.weather-metrics/);
  assert.match(styles, /\.weather-hourly/);
  assert.match(styles, /\.weather-sun/);
});
