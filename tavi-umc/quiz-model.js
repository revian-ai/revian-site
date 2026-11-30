export const QUESTIONS = Object.freeze([
  {
    id: "person",
    title: "Para quem você busca orientação?",
    hint: "Você pode responder para si ou ajudar um familiar.",
    options: [
      ["self", "Para mim"],
      ["family", "Para um familiar"],
    ],
  },
  {
    id: "urgency",
    title: "Existe algum sinal de alerta agora?",
    hint: "Dor no peito neste momento, falta de ar intensa ou desmaio recente.",
    options: [
      ["no", "Não há esses sinais agora"],
      ["yes", "Sim, há algum desses sinais"],
      ["unsure", "Não sei dizer com segurança"],
    ],
  },
  {
    id: "history",
    title: "Algum médico já falou sobre um procedimento?",
    hint: "Essa informação ajuda a equipe a entender em que etapa você está.",
    options: [
      ["recommended", "Sim, já existe uma indicação médica"],
      ["investigating", "Estamos investigando ou temos um exame alterado"],
      ["information", "Ainda não. Quero entender as opções"],
    ],
  },
  {
    id: "interest",
    title: "Sobre o que você gostaria de conversar?",
    hint: "Tudo bem se você ainda não souber o nome do procedimento.",
    options: [
      ["tavi", "TAVI ou problema na válvula aórtica"],
      ["cateterismo", "Cateterismo cardíaco"],
      ["angioplastia", "Angioplastia coronária"],
      ["unsure", "Ainda não sei. Preciso de orientação"],
    ],
  },
  {
    id: "location",
    title: "De onde você está falando?",
    hint: "O atendimento do UMC fica em Uberlândia, Minas Gerais.",
    options: [
      ["uberlandia", "Uberlândia"],
      ["region", "Outra cidade do Triângulo Mineiro ou região"],
      ["other", "Outra região"],
    ],
  },
]);

export function needsUrgentCare(answers) {
  return answers.urgency === "yes" || answers.urgency === "unsure";
}

export function validAnswers(answers) {
  return (
    QUESTIONS.every((q) =>
      q.options.some(([value]) => value === answers[q.id]),
    ) && !needsUrgentCare(answers)
  );
}

export function guidance(answers) {
  if (needsUrgentCare(answers))
    return "Procure atendimento de urgência. Não espere o retorno deste formulário.";
  if (answers.history === "recommended")
    return "Conte à equipe sobre a indicação que você já recebeu. Ela vai orientar os próximos passos para a avaliação.";
  if (answers.history === "investigating")
    return "A equipe pode orientar como organizar a avaliação. O questionário não permite concluir qual procedimento será necessário.";
  return "Você pode começar esclarecendo suas dúvidas com a equipe. A necessidade de exames ou tratamentos depende de uma avaliação profissional.";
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
  if (!consent)
    return "Para encaminhar a solicitação, precisamos da sua autorização de uso dos dados.";
  return "";
}
