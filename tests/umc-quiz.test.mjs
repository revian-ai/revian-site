import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  needsUrgentCare,
  validAnswers,
  guidance,
  normalizePhone,
  validateContact,
} from "../tavi-umc/quiz-model.js";

const complete = {
  person: "self",
  urgency: "no",
  history: "recommended",
  interest: "tavi",
  location: "uberlandia",
};
const contact = {
  name: "Pessoa de Teste",
  phone: "(34) 99999-0000",
  city: "Cidade de Teste",
  consent: true,
};

test("reported warning signs and uncertainty stop ordinary intake", () => {
  for (const urgency of ["yes", "unsure"]) {
    const answers = { ...complete, urgency };
    assert.equal(needsUrgentCare(answers), true);
    assert.equal(validAnswers(answers), false);
    assert.match(guidance(answers), /urgência/);
  }
});

test("informational interest, relatives and other regions remain eligible for contact", () => {
  const answers = {
    ...complete,
    person: "family",
    history: "information",
    interest: "unsure",
    location: "other",
  };
  assert.equal(validAnswers(answers), true);
  assert.match(guidance(answers), /avaliação profissional/);
  assert.doesNotMatch(guidance(answers), /não precisa|baixo risco|elegível/i);
});

test("a prior recommendation is reported context, not automatic treatment approval", () => {
  assert.match(guidance(complete), /indicação que você já recebeu/);
  assert.match(
    guidance({ ...complete, history: "investigating" }),
    /não permite concluir/,
  );
});

test("missing, unrecognized or forged answers cannot reach submission", () => {
  assert.equal(validAnswers({}), false);
  assert.equal(validAnswers({ ...complete, urgency: "safe" }), false);
  assert.equal(validAnswers({ ...complete, history: "<script>" }), false);
});

test("contact requires a Brazilian WhatsApp, city and explicit consent", () => {
  assert.equal(validateContact(contact), "");
  assert.equal(normalizePhone("+55 (34) 99999-0000"), "34999990000");
  assert.equal(
    validateContact({ ...contact, phone: "+55 (34) 99999-0000" }),
    "",
  );
  assert.match(validateContact({ ...contact, phone: "123" }), /WhatsApp/);
  assert.match(validateContact({ ...contact, consent: false }), /autorização/);
  assert.match(validateContact({ ...contact, city: "" }), /cidade/);
  assert.match(validateContact({ ...contact, name: "" }), /nome/);
});

test("preview is fail-closed and public files contain no internal recipient", async () => {
  const { CONFIG } = await import("../tavi-umc/config.js");
  assert.equal(CONFIG.mode, "preview");
  assert.equal(CONFIG.endpoint, "");
  for (const name of [
    "index.html",
    "script.js",
    "config.js",
    "quiz-model.js",
  ]) {
    const text = await readFile(
      new URL(`../tavi-umc/${name}`, import.meta.url),
      "utf8",
    );
    assert.doesNotMatch(text, /[\w.+-]+@revian\.com\.br/);
    assert.doesNotMatch(text, /localStorage|sessionStorage|sendBeacon/);
  }
});

test("search content and emergency access exist in static HTML", async () => {
  const html = await readFile(
    new URL("../tavi-umc/index.html", import.meta.url),
    "utf8",
  );
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(
    html,
    /rel="canonical" href="https:\/\/revian.com.br\/tavi-umc\/"/,
  );
  assert.match(html, /<noscript\s*>[\s\S]*tel:\+553432565900/);
  assert.match(html, /href="tel:192"/);
  const schema = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  );
  assert.equal(schema["@type"], "MedicalWebPage");
  assert.equal(schema.reviewedBy, undefined);
});
