import assert from "node:assert/strict";
import test from "node:test";

import { lessons } from "../src/lib/lessons.js";
import { SHARE_SIZE, buildShareText } from "../src/lib/share.js";

test("cartão deriva da lição e do passo", () => {
  const data = buildShareText(lessons[0], 0);
  assert.equal(data.title, lessons[0].title.pt);
  assert.equal(data.body, lessons[0].steps[0].text.pt);
  assert.match(data.eyebrow, /L1/);
  assert.equal(data.step, 1);
  assert.equal(data.total, lessons[0].steps.length);
  assert.equal(SHARE_SIZE.width, 1200);
  assert.equal(SHARE_SIZE.height, 630);
});

test("passo inválido lança RangeError", () => {
  assert.throws(() => buildShareText(lessons[0], -1), RangeError);
  assert.throws(() => buildShareText(lessons[0], 99), RangeError);
  assert.throws(() => buildShareText(null, 0), RangeError);
});
