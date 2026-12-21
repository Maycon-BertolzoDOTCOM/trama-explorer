import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  edgeById,
  edgeMidpoint,
  edgesOf,
  layout,
  neighbors,
  sequenceLayout,
  shortestPath,
  validateTopology,
  zoneById,
} from "../src/lib/graph.js";

const topology = JSON.parse(
  readFileSync(new URL("../src/data/topology.json", import.meta.url), "utf-8"),
);

test("topologia gerada é válida", () => {
  assert.doesNotThrow(() => validateTopology(topology));
  assert.ok(topology.zones.length >= 7);
  assert.ok(topology.edges.length >= 11);
});

test("rejeita zona duplicada", () => {
  const broken = {
    zones: [
      { id: "Z0", label: "a" },
      { id: "Z0", label: "b" },
    ],
    edges: [],
  };
  assert.throws(() => validateTopology(broken), /duplicada/);
});

test("rejeita aresta com zona inexistente", () => {
  const broken = {
    zones: [{ id: "Z0", label: "a" }],
    edges: [{ id: "F1", from: "Z0", to: "Z9" }],
  };
  assert.throws(() => validateTopology(broken), /inexistente/);
});

test("vizinhos e arestas de Z2", () => {
  const vizinhos = neighbors(topology, "Z2");
  assert.ok(vizinhos.includes("Z1"));
  assert.ok(vizinhos.includes("Z4"));
  assert.ok(vizinhos.includes("Z6"));
  assert.ok(edgesOf(topology, "Z2").length >= 3);
});

test("caminho mais curto Z1 -> Z4 passa por Z2", () => {
  assert.deepEqual(shortestPath(topology, "Z1", "Z4"), ["Z1", "Z2", "Z4"]);
  assert.deepEqual(shortestPath(topology, "Z1", "Z1"), ["Z1"]);
});

test("acessores por id", () => {
  assert.equal(zoneById(topology, "Z0")?.label, "Host/operador");
  assert.equal(zoneById(topology, "NOPE"), null);
  assert.equal(edgeById(topology, "F3")?.from, "Z2");
  assert.equal(edgeById(topology, "NOPE"), null);
});

test("layout cobre todas as zonas dentro dos limites", () => {
  const positions = layout(topology, 900, 520);
  assert.equal(positions.size, topology.zones.length);
  for (const { x, y } of positions.values()) {
    assert.ok(Number.isFinite(x) && Number.isFinite(y));
    assert.ok(x >= 0 && x <= 900 && y >= 0 && y <= 520);
  }
});

test("ponto médio é finito e deslocado", () => {
  const mid = edgeMidpoint({ x: 0, y: 0 }, { x: 100, y: 0 }, 10);
  assert.equal(mid.x, 50);
  assert.equal(mid.y, 10);
});

test("layout de sequência cobre arestas e fica dentro dos limites", () => {
  const seq = sequenceLayout(topology, 900, 520);
  const endpoints = new Set();
  for (const edge of topology.edges) {
    endpoints.add(edge.from);
    endpoints.add(edge.to);
  }
  assert.deepEqual(new Set(seq.lanes.map((lane) => lane.id)), endpoints);
  assert.equal(seq.messages.length, topology.edges.length);
  assert.deepEqual(
    seq.messages.map((message) => message.id),
    topology.edges.map((edge) => edge.id),
  );
  for (const lane of seq.lanes) {
    assert.ok(lane.x >= 0 && lane.x <= 900);
  }
  for (const message of seq.messages) {
    assert.ok(Number.isFinite(message.x1) && Number.isFinite(message.x2));
    assert.ok(message.y > seq.top && message.y < seq.bottom);
  }
});
