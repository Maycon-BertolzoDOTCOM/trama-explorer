import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { lessons } from "../src/lib/lessons.js";

const topology = JSON.parse(
  readFileSync(new URL("../src/data/topology.json", import.meta.url), "utf-8"),
);
const packets = JSON.parse(
  readFileSync(new URL("../src/data/packets.json", import.meta.url), "utf-8"),
);

const zoneIds = new Set(topology.zones.map((zone) => zone.id));
const edgeIds = new Set(topology.edges.map((edge) => edge.id));
const packetIds = new Set(packets.map((packet) => packet.id));

test("lições têm ids únicos e cinco braços", () => {
  const ids = lessons.map((lesson) => lesson.id);
  assert.deepEqual(ids, ["L1", "L2", "L3", "L4", "L5"]);
  assert.equal(new Set(ids).size, ids.length);
});

test("cada lição tem título bilíngue e ao menos dois passos", () => {
  for (const lesson of lessons) {
    assert.ok(lesson.title.pt && lesson.title.es, lesson.id);
    assert.ok(lesson.steps.length >= 2, lesson.id);
  }
});

test("cada passo tem texto em PT e ES", () => {
  for (const lesson of lessons) {
    for (const step of lesson.steps) {
      assert.ok(step.text.pt.length > 10, `${lesson.id} sem pt`);
      assert.ok(step.text.es.length > 10, `${lesson.id} sem es`);
    }
  }
});

test("todo alvo de passo existe no grafo ou nos pacotes", () => {
  for (const lesson of lessons) {
    for (const step of lesson.steps) {
      const { kind, id } = step.target;
      if (kind === "zone") assert.ok(zoneIds.has(id), `zona inexistente: ${id}`);
      else if (kind === "edge") assert.ok(edgeIds.has(id), `aresta inexistente: ${id}`);
      else if (kind === "packet") assert.ok(packetIds.has(id), `pacote inexistente: ${id}`);
      else assert.fail(`tipo de alvo desconhecido: ${kind}`);
    }
  }
});

test("a primeira lição começa no host", () => {
  assert.deepEqual(lessons[0].steps[0].target, { kind: "zone", id: "Z0" });
});
