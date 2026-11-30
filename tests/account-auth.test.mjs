import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const ui = readFileSync(new URL("../ui.css", import.meta.url), "utf8");

test("l’authentification est accessible dans l’en-tête et plus dans les réglages", () => {
  assert.match(index, /id="topbar-auth"/);
  assert.match(app, /data-action="account-open"/);
  assert.match(app, /data-action="account-google"/);
  assert.doesNotMatch(app, /\["github","⌥","GitHub"\]/);
  assert.doesNotMatch(app, /data-panel="github"/);
});

test("l’inscription demande deux mots de passe et bloque le presse-papiers", () => {
  assert.match(app, /name="passwordConfirm"/);
  assert.match(app, /password!==confirmPassword/);
  assert.match(app, /function lockPasswordClipboard/);
  assert.match(app, /\["copy","cut","paste","drop","dragstart","contextmenu"\]/);
});

test("les comptes PEPPER utilisent la confirmation e-mail et Google OAuth", () => {
  assert.match(app, /\/auth\/v1\/signup\?redirect_to=/);
  assert.match(app, /function sbGoogleSignIn\(\)/);
  assert.match(app, /provider","google"/);
  assert.match(app, /restoreSupabaseAuthFromUrl/);
  assert.match(app, /user_metadata/);
});

test("JALAP Modification effectue une recherche web et applique les opérations immédiatement", () => {
  assert.match(app, /tools:\[\{type:"web_search_20250305",name:"web_search",max_uses:3\}\]/);
  assert.match(app, /googleSearch:true,includeSources:true/);
  assert.match(app, /jalapPendingProposal\.length\)\{\s*applyJalapProposal\(\)/);
  assert.match(app, /function appendJalapSources/);
});

test("les réglages utilisent trois onglets et la connexion de compte est dans le header", () => {
  assert.match(ui, /\.settings-tabs\{display:grid;grid-template-columns:repeat\(3,1fr\)/);
  assert.match(ui, /\.topbar-auth\{position:absolute;left:8px/);
});
