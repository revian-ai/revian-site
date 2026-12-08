import test from "node:test";
import assert from "node:assert/strict";
import { bindVideo } from "../tavi-umc/videos.js";

function fixture(factory) {
  const nodes = Object.fromEntries(
    [".video-toggle", ".video-play", ".video-status"].map((name) => [
      name,
      {
        textContent: "",
        attributes: {},
        setAttribute(key, value) {
          this.attributes[key] = value;
        },
        removeAttribute(key) {
          delete this.attributes[key];
        },
        addEventListener(name, callback) {
          this[name] = callback;
        },
      },
    ]),
  );
  const card = {
    dataset: { videoTitle: "Vídeo de teste" },
    querySelector: (key) => nodes[key],
  };
  const events = {};
  const calls = [];
  const player = {
    on: (name, callback) => {
      events[name] = callback;
    },
    async play() {
      calls.push("play");
      events.play();
    },
    async pause() {
      calls.push("pause");
      events.pause();
    },
    async destroy() {
      calls.push("destroy");
    },
  };
  let loads = 0;
  const controller = bindVideo(card, async () => {
    loads++;
    return factory ? factory(player) : player;
  });
  return {
    nodes,
    card,
    player,
    events,
    calls,
    controller,
    loads: () => loads,
    click: () => nodes[".video-toggle"].click(),
  };
}

test("video does not load or play until clicked; click toggles playback and end restores play", async () => {
  const f = fixture();
  assert.equal(f.loads(), 0);
  assert.deepEqual(f.calls, []);
  await f.click();
  assert.equal(f.card.dataset.state, "playing");
  assert.match(f.nodes[".video-toggle"].attributes["aria-label"], /^Pausar/);
  await f.click();
  assert.deepEqual(f.calls, ["play", "pause"]);
  assert.equal(f.loads(), 1);
  f.events.ended();
  assert.equal(f.card.dataset.state, "paused");
});

test("a blocked player reports failure and the next click retries", async () => {
  let attempts = 0;
  const f = fixture((player) => {
    if (!attempts++) throw new Error("Network blocked");
    return player;
  });
  await f.click();
  assert.match(f.nodes[".video-status"].textContent, /tentar novamente/);
  assert.equal(f.nodes[".video-toggle"].attributes["aria-busy"], undefined);
  await f.click();
  assert.equal(f.card.dataset.state, "playing");
});

test("leaving the tab while loading cancels playback intent", async () => {
  let release;
  const f = fixture(
    (player) =>
      new Promise((resolve) => {
        release = () => resolve(player);
      }),
  );
  const pending = f.click();
  await f.controller.pause();
  release();
  await pending;
  assert.deepEqual(f.calls, ["pause"]);
});

test("failed playback removes its player so retry does not reuse the broken iframe", async () => {
  const f = fixture((player) => ({
    ...player,
    play: () => Promise.reject(new Error("Privacy restriction")),
  }));
  await f.click();
  assert.deepEqual(f.calls, ["destroy"]);
  assert.equal(f.card.dataset.state, "paused");
  await f.click();
  assert.equal(f.loads(), 2);
});
