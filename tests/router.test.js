import assert from "node:assert/strict";
import test from "node:test";

import { buildHash, parseHash } from "../src/lib/router.js";

test("round-trip de zona", () => {
  const hash = buildHash({ lesson: "L1", view: "network", kind: "zone", id: "Z0" });
  assert.equal(hash, "#/L1/network/z:Z0");
  assert.deepEqual(parseHash(hash), {
    lesson: "L1",
    view: "network",
    kind: "zone",
    id: "Z0",
  });
});

test("round-trip de aresta em sequence", () => {
  const hash = buildHash({ lesson: "L2", view: "sequence", kind: "edge", id: "F2" });
  assert.equal(hash, "#/L2/sequence/e:F2");
  assert.deepEqual(parseHash(hash), {
    lesson: "L2",
    view: "sequence",
    kind: "edge",
    id: "F2",
  });
});

test("view inválida cai em network", () => {
  assert.equal(parseHash("#/L2/bogus").view, "network");
});

test("seleção inválida é ignorada", () => {
  const route = parseHash("#/L1/network/x:abc");
  assert.equal(route.kind, null);
  assert.equal(route.id, null);
});

test("hash vazio não inventa lição", () => {
  const route = parseHash("");
  assert.equal(route.lesson, null);
  assert.equal(route.view, "network");
});
