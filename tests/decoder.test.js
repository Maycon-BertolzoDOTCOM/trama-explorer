import assert from "node:assert/strict";
import test from "node:test";

import { annotate, decodeFrame, summarize } from "../src/lib/decoder.js";

const frame = {
  jsonrpc: "2.0",
  id: 2,
  method: "tools/call",
  params: {
    name: "send_email",
    arguments: { path: "/srv/docs/a.md", body: "texto", limite: 10, tags: ["a"] },
  },
};

test("decode percorre o frame e anota campos", () => {
  const entries = decodeFrame(frame);
  const paths = entries.map((entry) => entry.path);
  assert.ok(paths.includes("params.arguments.path"));
  assert.ok(paths.includes("params.arguments.limite"));
  assert.ok(paths.includes("params.arguments.tags[0]"));
});

test("caminho é anotado como fronteira de filesystem", () => {
  const entry = decodeFrame(frame).find((item) => item.path === "params.arguments.path");
  assert.match(entry.note, /allowlist/);
  assert.equal(entry.risk, "info");
});

test("ferramenta de egresso é sinalizada", () => {
  const entry = decodeFrame(frame).find((item) => item.path === "params.name");
  assert.match(entry.note, /HITL/);
  assert.equal(entry.risk, "warn");
});

test("número sem máximo e array sem maxItems são sinalizados", () => {
  const entries = decodeFrame(frame);
  assert.match(entries.find((item) => item.path === "params.arguments.limite").note, /máximo/);
  assert.match(entries.find((item) => item.path === "params.arguments.tags").note, /maxItems/);
});

test("result e content são conteúdo externo", () => {
  const entries = decodeFrame({ result: { content: [{ text: "x" }] } });
  assert.equal(entries.find((item) => item.path === "result").risk, "warn");
  assert.equal(entries.find((item) => item.path === "result.content[0].text").risk, "warn");
});

test("summarize conta riscos", () => {
  const counts = summarize(decodeFrame(frame));
  assert.ok(counts.warn >= 1);
  assert.ok(counts.info >= 1);
});

test("annotate não muta a entrada", () => {
  const entry = { path: "a.path", value: "/x", type: "string" };
  const copy = { ...entry };
  annotate(entry);
  assert.deepEqual(entry, copy);
});
