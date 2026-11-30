import test from "node:test";
import assert from "node:assert/strict";
import {
  campaignAttribution,
  createTracker,
  funnelEvent,
} from "../tavi-umc/analytics.js";

test("only named funnel events and numeric step ordinals enter telemetry", () => {
  assert.deepEqual(funnelEvent("question_completed", 3), {
    event: "question_completed",
    version: 1,
    step: 3,
  });
  assert.deepEqual(
    funnelEvent("submitted", { phone: "34999990000", symptoms: ["fatigue"] }),
    { event: "submitted", version: 1 },
  );
  for (const step of [0, 7, "3", { age: "85plus" }])
    assert.equal(funnelEvent("question_viewed", step), null);
  for (const name of [
    "fatigue",
    "tavi",
    "34999990000",
    "utm_campaign",
    "__proto__",
  ])
    assert.equal(funnelEvent(name), null);
});
test("campaign attribution retains bounded codes, drops personal-looking input and unrelated parameters", () => {
  assert.deepEqual(
    campaignAttribution(
      "?utm_source=google&utm_medium=cpc&utm_campaign=umc_nov26&utm_content=ad-a&utm_term=valvula&gclid=secret&phone=34999990000",
    ),
    {
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "umc_nov26",
      utm_content: "ad-a",
      utm_term: "valvula",
    },
  );
  assert.deepEqual(
    campaignAttribution(
      "?utm_source=test%40example.com&utm_medium=https%3A%2F%2Ftest.com&utm_campaign=34-99999-0000&utm_content=" +
        "a".repeat(65) +
        "&utm_term=nome%20sobrenome",
    ),
    {},
  );
});
test("preview records inspectable events without transmitting them", () => {
  const observed = [];
  const sent = [];
  const track = createTracker({
    mode: "preview",
    endpoint: "/metrics",
    origin: "https://example.test",
    onEvent: (e) => observed.push(e),
    send: (...args) => sent.push(args),
  });
  track("quiz_started");
  track("demo_completed");
  assert.equal(sent.length, 0);
  assert.deepEqual(
    observed.map((e) => e.event),
    ["quiz_started", "demo_completed"],
  );
});
test("live transport omits cookies, referrer, personal data and UTMs; submitted remains distinct from demo", () => {
  const sent = [];
  const track = createTracker({
    mode: "live",
    endpoint: "/metrics",
    origin: "https://example.test",
    send: (...args) => sent.push(args),
  });
  track("submitted", {
    contact: "sensitive",
    attribution: { utm_campaign: "sensitive" },
  });
  assert.equal(sent[0][0], "https://example.test/metrics");
  assert.equal(sent[0][1].credentials, "omit");
  assert.equal(sent[0][1].referrerPolicy, "no-referrer");
  assert.deepEqual(JSON.parse(sent[0][1].body), {
    event: "submitted",
    version: 1,
  });
});
test("empty, third-party, insecure, query-bearing and credential-bearing collectors are rejected", () => {
  for (const endpoint of [
    "",
    "https://ads.test/collect",
    "http://example.test/events",
    "/events?patient=x",
    "/events#x",
    "https://user:pass@example.test/events",
  ]) {
    const sent = [];
    createTracker({
      mode: "live",
      endpoint,
      origin: "https://example.test",
      send: (...a) => sent.push(a),
    })("quiz_started");
    assert.equal(sent.length, 0, endpoint);
  }
});
test("telemetry failures never interrupt intake", async () => {
  for (const send of [
    () => {
      throw new Error("network");
    },
    () => Promise.reject(new Error("network")),
  ]) {
    const track = createTracker({
      mode: "live",
      endpoint: "/events",
      origin: "https://example.test",
      send,
    });
    assert.doesNotThrow(() => track("quiz_started"));
  }
  await new Promise((resolve) => setImmediate(resolve));
});
