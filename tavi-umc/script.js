import { CONFIG } from "./config.js";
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
} from "./quiz-model.js";
import { campaignAttribution, createTracker } from "./analytics.js";

const ICT_PHONE = { href: "tel:+553432565900", label: "(34) 3256-5900" };
const ADVANCE_DELAY = 180;

const app = document.querySelector("#quiz-app");
const panel = document.querySelector("#quiz-panel");
const content = document.querySelector("#quiz-content");
const error = document.querySelector("#quiz-error");
const back = document.querySelector("#quiz-back");
const progress = document.querySelector("#quiz-progress");
const stepLabel = document.querySelector("#step-label");
const preview = CONFIG.mode === "preview";
const emptyContact = () => ({
  name: "",
  phone: "",
  city: "",
  coverage: "",
  consent: false,
});
const state = {
  step: 0,
  answers: {},
  contact: emptyContact(),
  submitting: false,
  advancing: false,
  requestId: null,
  started: false,
};

const attribution = campaignAttribution(window.location.search);
const telemetryLog = document.querySelector("#telemetry-log");
const track = createTracker({
  mode: CONFIG.mode,
  endpoint: CONFIG.analyticsEndpoint,
  origin: location.origin,
  send: (url, options) => fetch(url, options),
  onEvent: (event) => {
    const item = document.createElement("li");
    item.textContent =
      event.event + (event.step ? ` · etapa ${event.step}` : "");
    telemetryLog.append(item);
    if (telemetryLog.children.length > 50)
      telemetryLog.firstElementChild.remove();
  },
});

function node(tag, attributes = {}, text = "") {
  const item = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes))
    item.setAttribute(key, value);
  if (text) item.textContent = text;
  return item;
}
function showError(message) {
  error.textContent = message;
  error.hidden = !message;
}
function startQuiz() {
  if (state.started) return;
  state.started = true;
  track("quiz_started");
  track("question_viewed", state.step + 1);
}
function phoneOption() {
  const p = node("p", { class: "phone-option" }, "Prefere ligar? ");
  p.append(node("a", { href: ICT_PHONE.href }, `${ICT_PHONE.label} · ICT/UMC`));
  return p;
}
function uncertaintyWarning(compact = false) {
  const box = node("aside", { class: "uncertainty-warning", role: "note" });
  if (compact) {
    box.append(
      node("strong", {}, "Sinal de alerta agora? "),
      node("a", { href: "tel:192" }, "Ligue 192"),
      " — não espere este contato.",
    );
    return box;
  }
  box.append(
    node("strong", {}, "Na dúvida sobre sinais de alerta, não espere."),
    node(
      "p",
      {},
      "Dor no peito agora, falta de ar forte ou desmaio pedem atendimento imediato. Este formulário não avalia urgências.",
    ),
    node("a", { href: "tel:192" }, "Ligar para o SAMU 192"),
  );
  return box;
}
// Keep the panel in view after each step without jumping when it already is.
// `align` pins the panel under the header so a long step (contact) fits.
function focusHeading(align = false) {
  const title = content.querySelector("legend, h3");
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  const top = panel.getBoundingClientRect().top;
  const header = document.querySelector(".site-header").offsetHeight;
  if (align || top < header || top > window.innerHeight * 0.6)
    window.scrollTo({
      top: window.scrollY + top - header - 12,
      behavior: "instant",
    });
}
function resetContent() {
  showError("");
  panel.classList.remove("is-compact");
  content.replaceChildren();
  content.classList.remove("quiz-content-enter");
  requestAnimationFrame(() => content.classList.add("quiz-content-enter"));
}
function setProgress(label, value) {
  stepLabel.textContent = label;
  progress.max = QUESTIONS.length + 1;
  progress.value = value;
}
function questionTitle(question) {
  if (state.answers.person !== "family") return question.title;
  if (question.id === "symptoms")
    return "Ao caminhar ou subir uma escada, seu familiar sente algum destes sinais?";
  if (question.id === "urgency")
    return "Agora, neste momento, seu familiar tem dor no peito, falta de ar forte ou desmaio?";
  return question.title;
}
function renderQuestion(focus = true) {
  resetContent();
  state.advancing = false;
  const question = QUESTIONS[state.step];
  setProgress(
    `Pergunta ${state.step + 1} de ${QUESTIONS.length}`,
    state.step + 1,
  );
  if (state.started) track("question_viewed", state.step + 1);
  back.hidden = state.step === 0;
  const fieldset = node("fieldset", { class: "quiz-fieldset" });
  fieldset.append(node("legend", {}, questionTitle(question)));
  const options = node("div", { class: "quiz-options" });
  for (const [value, label] of question.options) {
    const option = node(
      "button",
      {
        type: "button",
        class: "quiz-option",
        "aria-pressed": String(state.answers[question.id] === value),
      },
      label,
    );
    option.addEventListener("click", () => answer(question, value, option));
    options.append(option);
  }
  fieldset.append(options);
  content.append(fieldset);
  if (focus) focusHeading();
}
function answer(question, value, option) {
  if (state.advancing || state.submitting) return;
  state.advancing = true;
  startQuiz();
  state.answers[question.id] = value;
  state.requestId = null;
  for (const item of content.querySelectorAll(".quiz-option"))
    item.setAttribute("aria-pressed", String(item === option));
  track("question_completed", state.step + 1);
  setTimeout(advance, ADVANCE_DELAY);
}
function advance() {
  if (state.step === 1 && needsUrgentCare(state.answers))
    return renderEmergency();
  if (state.step === 1 && state.answers.urgency === "unsure")
    return renderUncertainty();
  if (state.step === QUESTIONS.length - 1) return renderContact();
  state.step++;
  renderQuestion();
}
function restart() {
  state.step = 0;
  state.started = false;
  state.answers = {};
  state.contact = emptyContact();
  state.requestId = null;
  renderQuestion();
}
function renderEmergency() {
  track("emergency_exit");
  resetContent();
  back.hidden = true;
  setProgress("Sua segurança vem primeiro", 2);
  const result = node("div", { class: "quiz-result emergency-result" });
  result.append(
    node("h3", {}, "Procure atendimento de urgência agora."),
    node(
      "p",
      {},
      "Ligue para o SAMU 192 ou vá a uma emergência. Não espere o retorno deste formulário: ele não avalia a gravidade da situação.",
    ),
    node(
      "a",
      { class: "button button-cta", href: "tel:192" },
      "Ligar para o SAMU 192",
    ),
  );
  const edit = node(
    "button",
    { type: "button", class: "back-button" },
    "Marquei por engano: revisar resposta",
  );
  edit.addEventListener("click", () => {
    state.step = 1;
    renderQuestion();
  });
  result.append(edit);
  content.append(result);
  focusHeading();
}
function renderUncertainty() {
  resetContent();
  back.hidden = true;
  setProgress("Antes de continuar", 2);
  content.append(
    node("h3", {}, "Tudo bem não ter certeza."),
    uncertaintyWarning(),
    node(
      "p",
      { class: "contact-context" },
      "Se não for uma urgência agora, continue: a equipe do UMC entra em contato para orientar.",
    ),
  );
  const proceed = node(
    "button",
    { type: "button", class: "button button-cta" },
    "Não é urgência agora. Continuar",
  );
  proceed.addEventListener("click", () => {
    state.step = 2;
    renderQuestion();
  });
  const edit = node(
    "button",
    { type: "button", class: "back-button" },
    "Revisar resposta",
  );
  edit.addEventListener("click", () => {
    state.step = 1;
    renderQuestion();
  });
  content.append(proceed, edit);
  focusHeading();
}
function inputField(form, id, label, attrs) {
  const field = node("label", { class: "field", for: id });
  field.append(node("span", { id: `${id}-label` }, label));
  const input = node("input", {
    id,
    name: id,
    "aria-labelledby": `${id}-label`,
    ...attrs,
  });
  input.value = state.contact[id] || "";
  input.addEventListener("input", () => {
    state.contact[id] = input.value;
    state.requestId = null;
    showError("");
  });
  field.append(input);
  form.append(field);
  return input;
}
function coverageField(form) {
  const group = node("fieldset", { class: "chip-group" });
  group.append(node("legend", {}, "Atendimento (opcional)"));
  const chips = node("div", { class: "chips" });
  for (const [value, label] of COVERAGE_OPTIONS) {
    const chip = node("label", { class: "chip" });
    const input = node("input", { type: "radio", name: "coverage", value });
    input.checked = state.contact.coverage === value;
    input.addEventListener("change", () => {
      state.contact.coverage = value;
      state.requestId = null;
    });
    chip.append(input, node("span", {}, label));
    chips.append(chip);
  }
  group.append(chips);
  form.append(group);
}
function renderContact() {
  if (!validAnswers(state.answers)) {
    state.step = 0;
    renderQuestion();
    return;
  }
  resetContent();
  back.hidden = true;
  setProgress("Último passo", QUESTIONS.length + 1);
  track("contact_form_shown");
  // Keep this step short so the submit button is visible without scrolling;
  // the personalized result is shown after sending.
  panel.classList.add("is-compact");
  content.append(
    node(
      "h3",
      { class: "contact-heading" },
      "Pronto! Para onde a equipe do UMC envia sua orientação?",
    ),
  );
  if (state.answers.urgency === "unsure")
    content.append(uncertaintyWarning(true));
  const form = node("form", { class: "contact-form" });
  form.noValidate = true;
  inputField(
    form,
    "name",
    state.answers.person === "family"
      ? "Seu nome (quem está respondendo)"
      : "Seu nome",
    { type: "text", autocomplete: "name", maxlength: "100", required: "" },
  );
  const phone = inputField(form, "phone", "WhatsApp com DDD", {
    type: "tel",
    inputmode: "tel",
    autocomplete: "tel",
    maxlength: "22",
    placeholder: "(34) 99999-0000",
    required: "",
  });
  phone.addEventListener("blur", () => {
    const d = normalizePhone(phone.value);
    if (d.length === 11) {
      phone.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
      state.contact.phone = phone.value;
    }
  });
  inputField(form, "city", "Cidade", {
    type: "text",
    autocomplete: "address-level2",
    maxlength: "100",
    required: "",
  });
  coverageField(form);
  const bot = node("div", { class: "bot-field", "aria-hidden": "true" });
  bot.append(
    node("input", {
      type: "text",
      name: "website",
      tabindex: "-1",
      autocomplete: "off",
    }),
  );
  form.append(bot);
  const consent = node("label", { class: "consent" });
  const check = node("input", {
    type: "checkbox",
    name: "consent",
    required: "",
  });
  check.checked = state.contact.consent;
  check.addEventListener("change", () => {
    state.contact.consent = check.checked;
    state.requestId = null;
    showError("");
  });
  const consentText = node(
    "span",
    {},
    "Autorizo a Revian e o UMC a usar meus dados e respostas para o contato. ",
  );
  const more = node("a", { href: "#privacidade" }, "Saiba mais");
  more.addEventListener("click", openPrivacy);
  consentText.append(more);
  consent.append(check, consentText);
  form.append(consent);
  const submit = node(
    "button",
    { class: "button button-cta contact-submit", type: "submit" },
    preview ? "Concluir demonstração" : "Quero que a equipe do UMC me chame",
  );
  const after = node("div", { class: "contact-after" });
  after.append(phoneOption());
  const revise = node(
    "button",
    { type: "button", class: "back-button" },
    "Revisar respostas",
  );
  revise.addEventListener("click", () => {
    state.step = QUESTIONS.length - 1;
    renderQuestion();
  });
  after.append(revise);
  form.append(submit, after);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitContact(form, submit, revise);
  });
  content.append(form);
  focusHeading(submit.getBoundingClientRect().bottom > window.innerHeight);
}
async function submitContact(form, button, revise) {
  if (state.submitting) return;
  showError("");
  const invalid = validateContact(state.contact);
  if (invalid) {
    showError(invalid);
    return;
  }
  if (!validCoverage(state.contact.coverage)) {
    showError("Revise a opção de atendimento.");
    return;
  }
  if (!canSubmit(state.answers, CONFIG)) {
    showError(
      `O formulário está indisponível. Para orientação, ligue para o ICT/UMC: ${ICT_PHONE.label}.`,
    );
    return;
  }
  if (preview) {
    track("demo_completed");
    renderSuccess(true);
    return;
  }
  let endpoint;
  try {
    endpoint = new URL(CONFIG.endpoint);
    if (endpoint.protocol !== "https:") throw new Error();
  } catch {
    showError(
      `O formulário está temporariamente indisponível. Ligue para o ICT/UMC: ${ICT_PHONE.label}.`,
    );
    return;
  }
  track("submission_attempted");
  state.requestId ||= crypto.randomUUID();
  const website = new FormData(form).get("website") || "";
  state.submitting = true;
  const label = button.textContent;
  for (const input of form.querySelectorAll("input")) input.disabled = true;
  button.disabled = true;
  revise.disabled = true;
  button.textContent = "Enviando…";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    // text/plain keeps this a simple CORS request (no preflight), which the
    // Apps Script receiver requires; the body is still JSON.
    const response = await fetch(endpoint.href, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      redirect: "follow",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
      body: JSON.stringify({
        requestId: state.requestId,
        answers: {
          ...state.answers,
          ...(state.contact.coverage
            ? { coverage: state.contact.coverage }
            : {}),
        },
        contact: {
          name: state.contact.name.trim(),
          phone: normalizePhone(state.contact.phone),
          city: state.contact.city.trim(),
        },
        consent: state.contact.consent,
        consentVersion: CONFIG.consentVersion,
        quizVersion: QUIZ_VERSION,
        attribution,
        website,
      }),
    });
    const result = await response.json();
    if (!response.ok || result.status !== "accepted")
      throw new Error("not_accepted");
    track("submitted");
    renderSuccess(false);
  } catch {
    track("submission_failed");
    showError(
      `Não foi possível confirmar o envio. Suas respostas continuam aqui: tente de novo ou ligue para o ICT/UMC: ${ICT_PHONE.label}.`,
    );
  } finally {
    clearTimeout(timer);
    state.submitting = false;
    for (const input of form.querySelectorAll("input")) input.disabled = false;
    button.disabled = false;
    revise.disabled = false;
    button.textContent = label;
  }
}
function renderSuccess(isPreview) {
  const urgencyUnsure = state.answers.urgency === "unsure";
  const personalResult = guidance(state.answers);
  resetContent();
  back.hidden = true;
  setProgress(
    isPreview ? "Demonstração concluída" : "Solicitação recebida",
    QUESTIONS.length + 1,
  );
  const result = node("div", { class: "quiz-result success-result" });
  result.append(
    node(
      "h3",
      {},
      isPreview
        ? "Pronto. Este é o final da demonstração."
        : "Recebemos! A equipe do UMC vai falar com você.",
    ),
    node(
      "p",
      {},
      isPreview
        ? "Nenhum dado foi enviado. Na versão ativa, a solicitação segue para a equipe do UMC em até 1 dia útil."
        : "Sua solicitação segue para a equipe do UMC em até 1 dia útil. O contato será pelo WhatsApp informado.",
    ),
  );
  const context = node("div", { class: "contact-context" });
  context.append(
    node("strong", {}, "Pelo que você contou:"),
    node("p", {}, personalResult),
  );
  result.append(context);
  const ready = node("ul", { class: "callback-checklist" });
  for (const text of [
    "Deixe o WhatsApp por perto.",
    "Separe exames e pedidos médicos, se tiver.",
    "O envio não confirma consulta nem indicação de procedimento.",
  ])
    ready.append(node("li", {}, text));
  result.append(ready, phoneOption());
  if (urgencyUnsure) result.append(uncertaintyWarning());
  const reset = node(
    "button",
    { type: "button", class: "back-button" },
    "Voltar ao início",
  );
  reset.addEventListener("click", restart);
  result.append(reset);
  content.append(result);
  state.answers = {};
  state.contact = emptyContact();
  state.requestId = null;
  focusHeading();
}
function openPrivacy() {
  document.querySelector("#privacidade").open = true;
}
back.addEventListener("click", () => {
  if (state.step > 0 && !state.submitting) {
    state.step--;
    renderQuestion();
  }
});
for (const link of document.querySelectorAll('a[href="#privacidade"]'))
  link.addEventListener("click", openPrivacy);
if (preview) {
  document.querySelector("#preview-bar").hidden = false;
  document.querySelector("#quiz-preview").hidden = false;
  document.querySelector("#telemetry-preview").hidden = false;
  for (const item of document.querySelectorAll(".preview-only"))
    item.hidden = false;
}
const mobileCTA = document.querySelector("#mobile-cta");
if ("IntersectionObserver" in window) {
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    mobileCTA.classList.toggle("is-hidden", visible.size > 0);
  });
  // Hide the floating CTA while the quiz or any inline CTA is already on screen.
  for (const target of document.querySelectorAll(
    "#quiz-panel, main .button-cta",
  ))
    observer.observe(target);
}
app.hidden = false;
renderQuestion(false);

const header = document.querySelector(".site-header");
if ("ResizeObserver" in window)
  new ResizeObserver(() => {
    document.documentElement.style.setProperty(
      "--anchor-offset",
      `${header.getBoundingClientRect().height + 16}px`,
    );
  }).observe(header);
