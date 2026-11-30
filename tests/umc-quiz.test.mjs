import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  QUESTIONS,
  QUIZ_VERSION,
  COVERAGE_OPTIONS,
  needsUrgentCare,
  validAnswers,
  validCoverage,
  canSubmit,
  guidance,
  normalizePhone,
  validateContact,
} from "../tavi-umc/quiz-model.js";
import { CONFIG } from "../tavi-umc/config.js";
const complete = {
  person: "self",
  urgency: "no",
  symptoms: "breath",
  history: "stenosis",
  age: "65to74",
};
const contact = {
  name: "Pessoa de Teste",
  phone: "(34) 99999-0000",
  city: "Cidade de Teste",
  consent: true,
};
const approved = (version = QUIZ_VERSION) => ({
  mode: "live",
  clinicalApproval: {
    version,
    reviewer: "Revisor sintético",
    date: "2026-11-30",
  },
});
const file = (name) =>
  readFile(new URL(`../tavi-umc/${name}`, import.meta.url), "utf8");

test("quiz stays quick: five single-choice questions with few options", () => {
  assert.equal(QUESTIONS.length, 5);
  for (const question of QUESTIONS) {
    assert.equal(question.multiple, undefined);
    assert.ok(question.options.length >= 2 && question.options.length <= 5);
  }
  assert.deepEqual(
    QUESTIONS.map((q) => q.id),
    ["person", "urgency", "symptoms", "history", "age"],
  );
});
test("reported warning signs stop ordinary intake and direct to urgent care", () => {
  const answers = { ...complete, urgency: "yes" };
  assert.equal(needsUrgentCare(answers), true);
  assert.equal(validAnswers(answers), false);
  assert.equal(canSubmit(answers, CONFIG), false);
  assert.match(guidance(answers), /urgência/);
});
test("uncertainty can continue; live flows require approval of this quiz version", () => {
  const answers = { ...complete, urgency: "unsure" };
  assert.equal(validAnswers(answers), true);
  assert.equal(canSubmit(answers, { mode: "preview" }), true);
  for (const urgency of ["no", "unsure"]) {
    const current = { ...complete, urgency };
    assert.equal(
      canSubmit(current, { mode: "live", clinicalApproval: null }),
      false,
    );
    assert.equal(canSubmit(current, approved("umc-quiz-v2")), false);
    assert.equal(canSubmit(current, approved()), true);
  }
});
test("guidance responds to the reported history without prescribing treatment", () => {
  assert.match(guidance(complete), /Só a avaliação médica/);
  assert.match(
    guidance({ ...complete, history: "murmur" }),
    /não confirma estenose/,
  );
  assert.match(
    guidance({ ...complete, history: "coronary" }),
    /artérias do coração/,
  );
  assert.match(guidance({ ...complete, history: "no" }), /diferentes causas/);
  assert.match(
    guidance({ ...complete, history: "no", symptoms: "none" }),
    /não exclui um problema/,
  );
});
test("age, relatives and lack of knowledge do not exclude visitors or recommend procedures", () => {
  for (const [age] of QUESTIONS.find((q) => q.id === "age").options)
    for (const [symptoms] of QUESTIONS.find((q) => q.id === "symptoms")
      .options) {
      const answers = {
        ...complete,
        person: "family",
        history: "no",
        symptoms,
        age,
      };
      assert.equal(validAnswers(answers), true);
      assert.match(guidance(answers), /cardiologista|avaliação profissional/);
      assert.doesNotMatch(
        guidance(answers),
        /baixo risco|elegível|precisa fazer/i,
      );
    }
});
test("missing, unrecognized and forged answers fail validation", () => {
  assert.equal(validAnswers({}), false);
  for (const q of QUESTIONS) {
    assert.equal(validAnswers({ ...complete, [q.id]: undefined }), false);
    assert.equal(validAnswers({ ...complete, [q.id]: "<script>" }), false);
    assert.equal(validAnswers({ ...complete, [q.id]: ["breath"] }), false);
  }
});
test("coverage is optional and restricted to known options", () => {
  assert.equal(validCoverage(""), true);
  for (const [value] of COVERAGE_OPTIONS) assert.equal(validCoverage(value), true);
  assert.equal(validCoverage("sus<script>"), false);
});
test("contact requires Brazilian WhatsApp, city and explicit boolean consent", () => {
  assert.equal(validateContact(contact), "");
  assert.equal(normalizePhone("+55 (34) 99999-0000"), "34999990000");
  assert.equal(
    validateContact({ ...contact, phone: "+55 (34) 99999-0000" }),
    "",
  );
  assert.match(validateContact({ ...contact, phone: "123" }), /WhatsApp/);
  for (const consent of [false, "true", 1])
    assert.match(validateContact({ ...contact, consent }), /autorização/);
  assert.match(validateContact({ ...contact, city: "" }), /cidade/);
});
test("operator launch approval is explicit, current and never a clinical review", () => {
  const operator = (overrides = {}) => ({
    mode: "live",
    clinicalApproval: null,
    operatorApproval: {
      version: QUIZ_VERSION,
      approvedBy: "Revian (operação)",
      date: "2026-11-30",
      clinicalReview: "pending",
      ...overrides,
    },
  });
  assert.equal(canSubmit(complete, operator()), true);
  assert.equal(canSubmit(complete, operator({ version: "umc-quiz-v2" })), false);
  assert.equal(canSubmit(complete, operator({ approvedBy: "" })), false);
  assert.equal(canSubmit(complete, operator({ clinicalReview: "done" })), false);
  assert.equal(
    canSubmit({ ...complete, urgency: "yes" }, operator()),
    false,
  );
});
test("config is either fail-closed preview or a live Apps Script intake; no recipient or storage in assets", async () => {
  if (CONFIG.mode === "preview") assert.equal(CONFIG.endpoint, "");
  else {
    assert.equal(CONFIG.mode, "live");
    assert.match(
      CONFIG.endpoint,
      /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/,
    );
    assert.equal(canSubmit(complete, CONFIG), true);
    // A clinical reviewer is only recorded once UMC actually approves.
    if (CONFIG.clinicalApproval === null)
      assert.equal(CONFIG.operatorApproval.clinicalReview, "pending");
  }
  assert.equal(CONFIG.analyticsEndpoint, "");
  for (const name of [
    "index.html",
    "script.js",
    "config.js",
    "quiz-model.js",
    "analytics.js",
  ]) {
    const source = await file(name);
    assert.doesNotMatch(source, /[\w.+-]+@revian\.com\.br/);
    assert.doesNotMatch(
      source,
      /localStorage|sessionStorage|gtag\(|fbq\(|dataLayer/,
    );
  }
});
test("quiz sits in the hero and every CTA leads to it", async () => {
  const html = await file("index.html");
  const hero = html.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
  assert.match(hero, /id="quiz-panel"/);
  assert.match(hero, /id="orientacao"/);
  const ctas = [...html.matchAll(/class="button button-cta[^"]*" href="([^"]+)"/g)];
  assert.ok(ctas.length >= 5);
  for (const [, href] of ctas) assert.equal(href, "#orientacao");
});
test("static medical content, emergency access, organization and physician data have no fabricated reviewer", async () => {
  const html = await file("index.html");
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>\s*TAVI em Uberlândia/);
  assert.match(
    html,
    /rel="canonical" href="https:\/\/revian.com.br\/tavi-umc\/"/,
  );
  assert.match(html, /<noscript\s*>[\s\S]*tel:\+553432565900/);
  assert.match(html, /href="tel:192"/);
  assert.match(html, /og:image:width" content="1200"/);
  assert.match(html, /og:image:height" content="630"/);
  assert.match(html, /CRM-MG 22120/);
  const schema = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  );
  assert.equal(
    schema["@graph"].find((s) => s["@type"] === "Hospital").address.postalCode,
    "38411-186",
  );
  assert.equal(
    schema["@graph"].find((s) => s["@type"] === "Physician").identifier.value,
    "22120",
  );
  assert.equal(
    schema["@graph"].find((s) => s["@type"] === "MedicalWebPage").reviewedBy,
    undefined,
  );
});
test("schema FAQs match the visible HTML, including forwarding expectations", async () => {
  const html = await file("index.html");
  const clean = (text) =>
    text
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const visible = [
    ...html.matchAll(
      /<details>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g,
    ),
  ].map((m) => ({ name: clean(m[1]), text: clean(m[2]) }));
  const schema = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  );
  const faq = schema["@graph"].find((s) => s["@type"] === "FAQPage");
  assert.ok(visible.length >= 4);
  assert.deepEqual(
    faq.mainEntity.map((q) => ({ name: q.name, text: q.acceptedAnswer.text })),
    visible,
  );
  assert.match(visible.at(-1).text, /retorno depende da equipe/);
});
