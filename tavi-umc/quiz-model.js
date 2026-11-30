// Quick, tap-to-advance quiz. Every question is single choice so one tap
// answers it. Coverage is asked on the contact step (optional) to keep the
// quiz itself short.
export const QUIZ_VERSION = "umc-quiz-v3";

export const QUESTIONS = Object.freeze([
  {
    id: "person",
    title: "Para quem é a avaliação?",
    options: [
      ["self", "Para mim"],
      ["family", "Para meu pai, mãe ou outro familiar"],
    ],
  },
  {
    id: "urgency",
    title: "Agora, neste momento, há dor no peito, falta de ar forte ou desmaio?",
    options: [
      ["no", "Não, nada disso agora"],
      ["yes", "Sim, está acontecendo"],
      ["unsure", "Não sei dizer"],
    ],
  },
  {
    id: "symptoms",
    title: "Ao caminhar ou subir uma escada, aparece algum destes sinais?",
    options: [
      ["breath", "Cansaço ou falta de ar"],
      ["chest_pain", "Dor ou aperto no peito"],
      ["dizziness", "Tontura ou sensação de desmaio"],
      ["several", "Mais de um desses"],
      ["none", "Nenhum, ou não sei"],
    ],
  },
  {
    id: "history",
    title: "Algum médico já falou sobre…",
    options: [
      ["stenosis", "Estenose aórtica ou TAVI"],
      ["murmur", "Sopro no coração"],
      ["coronary", "Cateterismo ou angioplastia"],
      ["no", "Ainda não, ou não lembro"],
    ],
  },
  {
    id: "age",
    title: "Qual a idade de quem precisa da avaliação?",
    options: [
      ["under65", "Menos de 65 anos"],
      ["65to74", "65 a 74 anos"],
      ["75plus", "75 anos ou mais"],
      ["unsure", "Prefiro não dizer"],
    ],
  },
]);

export const COVERAGE_OPTIONS = Object.freeze([
  ["insurance", "Convênio"],
  ["private", "Particular"],
  ["unsure", "Não sei"],
]);

export function validAnswer(question, answer) {
  return question.options.some(([value]) => value === answer);
}
export function needsUrgentCare(answers) {
  return answers.urgency === "yes";
}
export function validAnswers(answers) {
  return (
    QUESTIONS.every((question) =>
      validAnswer(question, answers[question.id]),
    ) && !needsUrgentCare(answers)
  );
}
export function validCoverage(value) {
  return value === "" || COVERAGE_OPTIONS.some(([option]) => option === value);
}
// Live intake needs a recorded decision for this quiz version: either the
// clinical review by UMC, or Revian's operator decision to launch while that
// review is pending (never attributed to a physician).
export function liveApproved(config) {
  const clinical = config.clinicalApproval;
  const operator = config.operatorApproval;
  return (
    (clinical?.version === QUIZ_VERSION &&
      Boolean(clinical.reviewer) &&
      Boolean(clinical.date)) ||
    (operator?.version === QUIZ_VERSION &&
      Boolean(operator.approvedBy) &&
      Boolean(operator.date) &&
      operator.clinicalReview === "pending")
  );
}
export function canSubmit(answers, config) {
  return (
    validAnswers(answers) &&
    (config.mode === "preview" ||
      (config.mode === "live" && liveApproved(config)))
  );
}
const REPORTED_SYMPTOMS = ["breath", "chest_pain", "dizziness", "several"];
export function hasSymptoms(answers) {
  return REPORTED_SYMPTOMS.includes(answers.symptoms);
}
// Short, personal result. Never confirms a diagnosis or a procedure.
export function guidance(answers) {
  if (needsUrgentCare(answers))
    return "Procure atendimento de urgência. Não espere o retorno deste formulário.";
  if (answers.history === "stenosis")
    return "Com o que o médico já falou, o próximo passo é levar seus exames para a equipe de cardiologia do UMC. Só a avaliação médica define se o TAVI ou outro tratamento faz sentido.";
  if (answers.history === "murmur")
    return "Um sopro merece ser esclarecido por um cardiologista, que pode avaliar a válvula aórtica. Sozinho, o sopro não confirma estenose nem indica um procedimento.";
  if (answers.history === "coronary")
    return "A equipe do UMC pode orientar a avaliação das artérias do coração e o que fazer com a recomendação que você recebeu.";
  if (hasSymptoms(answers))
    return "Esses sinais ao esforço merecem avaliação por um cardiologista. Eles têm diferentes causas, inclusive nas válvulas ou artérias do coração. O questionário não identifica a causa.";
  return "Você pode tirar suas dúvidas com a equipe mesmo sem saber qual procedimento procurar. Não ter sintomas aqui não exclui um problema: quem define é a avaliação profissional.";
}
export function normalizePhone(value) {
  let digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13))
    digits = digits.slice(2);
  return digits;
}
export function validateContact({ name, phone, city, consent }) {
  if (!name || name.trim().length < 2 || name.trim().length > 100)
    return "Informe seu nome, com pelo menos 2 caracteres.";
  if (!/^[1-9][0-9]9[0-9]{8}$/.test(normalizePhone(phone)))
    return "Informe um WhatsApp brasileiro com DDD e 9 dígitos. Exemplo: (34) 99999-0000.";
  if (!city || city.trim().length < 2 || city.trim().length > 100)
    return "Informe a cidade de onde você fala.";
  if (consent !== true)
    return "Para encaminhar a solicitação, precisamos da sua autorização de uso dos dados.";
  return "";
}
