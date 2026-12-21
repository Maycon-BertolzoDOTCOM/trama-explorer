import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf-8");

function block(selector) {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `bloco ${selector} ausente`);
  const end = css.indexOf("}", start);
  const body = css.slice(start, end);
  const names = new Set();
  for (const match of body.matchAll(/(--[\w-]+)\s*:/g)) names.add(match[1]);
  return names;
}

const escuro = block(":root");
const claro = block(':root[data-theme="light"]');

const camadas = (name) =>
  name.startsWith("--seed-") ||
  name.startsWith("--surface-") ||
  name.startsWith("--text-") ||
  name.startsWith("--border-");

test("tema claro cobre todas as camadas semânticas do escuro", () => {
  const faltando = [...escuro].filter((name) => camadas(name) && !claro.has(name));
  assert.deepEqual(faltando, []);
});

test("tema claro não redefine aliases nem tipografia", () => {
  const extras = [...claro].filter((name) => !camadas(name));
  assert.deepEqual(extras, []);
});

test("tema claro não introduz token que o escuro não conhece", () => {
  const orfaos = [...claro].filter((name) => !escuro.has(name));
  assert.deepEqual(orfaos, []);
});

test("aliases apontam para tokens da camada map", () => {
  const start = css.indexOf(":root {");
  const body = css.slice(start, css.indexOf("}", start));
  const aliases = [...body.matchAll(/(--[\w-]+)\s*:\s*var\((--[\w-]+)\)/g)];
  assert.ok(aliases.length >= 10);
  for (const [, , alvo] of aliases) {
    assert.ok(escuro.has(alvo), `alias aponta para token inexistente: ${alvo}`);
  }
});
