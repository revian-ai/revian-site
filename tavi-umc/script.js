import { CONFIG } from "./config.js";
import {
  QUESTIONS,
  needsUrgentCare,
  validAnswers,
  guidance,
  normalizePhone,
  validateContact,
} from "./quiz-model.js";

const app = document.querySelector("#quiz-app");
const content = document.querySelector("#quiz-content");
const error = document.querySelector("#quiz-error");
const actions = document.querySelector("#quiz-actions");
const back = document.querySelector("#quiz-back");
const next = document.querySelector("#quiz-next");
const progress = document.querySelector("#quiz-progress");
const stepLabel = document.querySelector("#step-label");
const stepPercent = document.querySelector("#step-percent");
const preview = CONFIG.mode === "preview";
const state = {
  step: 0,
  answers: {},
  contact: { name: "", phone: "", city: "", consent: false },
  submitting: false,
  requestId: null,
};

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
function focusHeading() {
  const title = content.querySelector("legend, h3");
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  if (window.matchMedia("(max-width: 800px)").matches)
    document
      .querySelector("#quiz-panel")
      .scrollIntoView({ block: "start", behavior: "instant" });
}
function resetContent() {
  showError("");
  content.replaceChildren();
  content.classList.remove("quiz-content-enter");
  requestAnimationFrame(() => content.classList.add("quiz-content-enter"));
}
function setProgress(label, value) {
  stepLabel.textContent = label;
  progress.value = value;
  stepPercent.textContent = `${value * 20}%`;
}
function renderQuestion(focus = true) {
  resetContent();
  actions.hidden = false;
  const question = QUESTIONS[state.step];
  setProgress(`Pergunta ${state.step + 1} de 5`, state.step + 1);
  back.disabled = state.step === 0;
  next.textContent = state.step === 4 ? "Ver meu próximo passo" : "Continuar";
  const fieldset = node("fieldset", { class: "quiz-fieldset" });
  fieldset.append(node("legend", {}, question.title));
  fieldset.append(
    node("p", { class: "question-hint", id: "question-hint" }, question.hint),
  );
  const options = node("div", { class: "quiz-options" });
  for (const [value, label] of question.options) {
    const option = node("label", { class: "quiz-option" });
    const input = node("input", {
      type: "radio",
      name: question.id,
      value,
      "aria-describedby": "question-hint",
    });
    input.checked = state.answers[question.id] === value;
    input.addEventListener("change", () => {
      state.answers[question.id] = value;
      state.requestId = null;
      showError("");
    });
    option.append(input, node("span", {}, label));
    options.append(option);
  }
  fieldset.append(options);
  content.append(fieldset);
  if (focus) focusHeading();
}
function restart() {
  state.step = 0;
  state.answers = {};
  state.contact = { name: "", phone: "", city: "", consent: false };
  state.requestId = null;
  renderQuestion();
}
function renderEmergency() {
  resetContent();
  actions.hidden = true;
  setProgress("Sua segurança vem primeiro", 2);
  const result = node("div", { class: "quiz-result emergency-result" });
  result.append(node("h3", {}, "Procure atendimento de urgência."));
  result.append(
    node(
      "p",
      {},
      "Os sinais que você informou, ou a dúvida sobre eles, precisam de orientação imediata. Não espere o retorno deste formulário.",
    ),
  );
  result.append(
    node(
      "p",
      {},
      "Ligue para o SAMU pelo 192 ou procure uma emergência. Este questionário não consegue avaliar a gravidade da situação.",
    ),
  );
  result.append(
    node("a", { class: "button", href: "tel:192" }, "Ligar para o SAMU 192"),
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
function inputField(form, id, label, attrs, hint = "") {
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
  if (hint) {
    const small = node("small", { id: `${id}-hint` }, hint);
    field.append(small);
    input.setAttribute("aria-describedby", small.id);
  }
  form.append(field);
  return input;
}
function renderContact() {
  if (!validAnswers(state.answers)) {
    state.step = 0;
    renderQuestion();
    return;
  }
  resetContent();
  actions.hidden = true;
  setProgress("Agora, como podemos falar com você?", 5);
  content.append(
    node(
      "h3",
      { class: "contact-heading" },
      "Seu próximo passo é conversar com a equipe.",
    ),
  );
  content.append(
    node("p", { class: "contact-context" }, guidance(state.answers)),
  );
  const form = node("form", { class: "contact-form" });
  form.noValidate = true;
  inputField(
    form,
    "name",
    state.answers.person === "family"
      ? "Seu nome (de quem está respondendo)"
      : "Seu nome",
    { type: "text", autocomplete: "name", maxlength: "100", required: "" },
  );
  const phone = inputField(
    form,
    "phone",
    "Seu WhatsApp com DDD",
    {
      type: "tel",
      inputmode: "tel",
      autocomplete: "tel",
      maxlength: "22",
      placeholder: "(34) 99999-0000",
      required: "",
    },
    "Use o número pelo qual você quer receber o contato.",
  );
  phone.addEventListener("blur", () => {
    const d = normalizePhone(phone.value);
    if (d.length === 11) {
      phone.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
      state.contact.phone = phone.value;
    }
  });
  if (state.answers.location === "uberlandia" && !state.contact.city)
    state.contact.city = "Uberlândia";
  inputField(form, "city", "Sua cidade", {
    type: "text",
    autocomplete: "address-level2",
    maxlength: "100",
    required: "",
  });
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
  consent.append(
    check,
    node(
      "span",
      {},
      "Autorizo o uso dos meus dados de contato e das respostas para encaminhamento e avaliação pela equipe do UMC.",
    ),
  );
  form.append(consent);
  const submit = node(
    "button",
    { class: "button contact-submit", type: "submit" },
    preview ? "Concluir demonstração" : "Solicitar contato da equipe UMC",
  );
  form.append(submit);
  const revise = node(
    "button",
    { type: "button", class: "back-button" },
    "Revisar minhas respostas",
  );
  revise.addEventListener("click", () => {
    state.step = 4;
    renderQuestion();
  });
  form.append(revise);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitContact(form, submit, revise);
  });
  content.append(form);
  focusHeading();
}
async function submitContact(form, button, revise) {
  if (state.submitting) return;
  showError("");
  const invalid = validateContact(state.contact);
  if (invalid) {
    showError(invalid);
    return;
  }
  if (!validAnswers(state.answers)) {
    showError("Revise suas respostas antes de continuar.");
    return;
  }
  if (preview) {
    renderSuccess(true);
    return;
  }
  let endpoint;
  try {
    endpoint = new URL(CONFIG.endpoint);
    if (endpoint.protocol !== "https:") throw new Error();
  } catch {
    showError(
      "O formulário está temporariamente indisponível. Entre em contato com o ICT pelo telefone (34) 3256-5900.",
    );
    return;
  }
  state.requestId ||= crypto.randomUUID();
  state.submitting = true;
  button.disabled = true;
  revise.disabled = true;
  button.textContent = "Enviando solicitação…";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(endpoint.href, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      signal: controller.signal,
      body: JSON.stringify({
        requestId: state.requestId,
        answers: state.answers,
        contact: {
          name: state.contact.name.trim(),
          phone: normalizePhone(state.contact.phone),
          city: state.contact.city.trim(),
        },
        consent: state.contact.consent,
        consentVersion: CONFIG.consentVersion,
        website: new FormData(form).get("website") || "",
      }),
    });
    const result = await response.json();
    if (!response.ok || result.status !== "accepted")
      throw new Error("not_accepted");
    renderSuccess(false);
  } catch {
    showError(
      "Não foi possível confirmar o recebimento. Suas respostas continuam aqui. Você pode tentar novamente ou falar com o ICT pelo (34) 3256-5900.",
    );
  } finally {
    clearTimeout(timer);
    state.submitting = false;
    button.disabled = false;
    revise.disabled = false;
    button.textContent = "Solicitar contato da equipe UMC";
  }
}
function renderSuccess(isPreview) {
  resetContent();
  actions.hidden = true;
  setProgress(isPreview ? "Demonstração concluída" : "Solicitação recebida", 5);
  const result = node("div", { class: "quiz-result" });
  result.append(
    node(
      "h3",
      {},
      isPreview
        ? "Pronto. Este é o final da demonstração."
        : "Obrigado. Recebemos sua solicitação.",
    ),
  );
  result.append(
    node(
      "p",
      {},
      isPreview
        ? "Nenhum dado foi enviado. Na versão ativa, suas respostas serão encaminhadas para avaliação pela equipe do UMC."
        : "Suas respostas serão encaminhadas para avaliação pela equipe do UMC. O contato será feito pelo WhatsApp informado para orientar os próximos passos.",
    ),
  );
  result.append(
    node(
      "p",
      {},
      "O envio não confirma consulta nem indicação de um procedimento. Se houver sinais de urgência, procure atendimento imediato.",
    ),
  );
  const reset = node(
    "button",
    { type: "button", class: "back-button" },
    "Voltar ao início do questionário",
  );
  reset.addEventListener("click", restart);
  result.append(reset);
  content.append(result);
  state.answers = {};
  state.contact = { name: "", phone: "", city: "", consent: false };
  state.requestId = null;
  focusHeading();
}
back.addEventListener("click", () => {
  if (state.step > 0) {
    state.step--;
    renderQuestion();
  }
});
next.addEventListener("click", () => {
  if (!state.answers[QUESTIONS[state.step].id]) {
    showError("Escolha uma opção para continuar.");
    return;
  }
  if (state.step === 1 && needsUrgentCare(state.answers)) {
    renderEmergency();
    return;
  }
  if (state.step === 4) {
    renderContact();
    return;
  }
  state.step++;
  renderQuestion();
});
for (const link of document.querySelectorAll("[data-interest]"))
  link.addEventListener("click", () => {
    if (state.step < 4 && !state.submitting) {
      state.answers.interest = link.dataset.interest;
      state.requestId = null;
      if (state.step === 3) renderQuestion(false);
    }
  });
document
  .querySelector('a[href="#privacidade"]')
  .addEventListener("click", () => {
    document.querySelector("#privacidade").open = true;
  });
if (preview) {
  document.querySelector("#preview-bar").hidden = false;
  document.querySelector("#quiz-preview").hidden = false;
  for (const item of document.querySelectorAll(".preview-only"))
    item.hidden = false;
}
const mobileCTA = document.querySelector("#mobile-cta");
if ("IntersectionObserver" in window) {
  const visibleSections = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      }
      mobileCTA.classList.toggle("is-hidden", visibleSections.size > 0);
    },
    { rootMargin: "0px 0px 0px 0px", threshold: 0 },
  );
  observer.observe(document.querySelector("#inicio"));
  observer.observe(document.querySelector("#orientacao"));
}
app.hidden = false;
renderQuestion(false);
