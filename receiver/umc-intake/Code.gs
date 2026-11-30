/**
 * UMC TAVI intake receiver (Google Apps Script web app).
 *
 * Stores each request from revian.com.br/tavi-umc in a private Google Sheet
 * owned by the Revian account that deploys this script, and sends that account
 * a notification email WITHOUT patient data (the data stays in the Sheet).
 *
 * Nothing secret lives in this file or in the public repo. The Sheet ID and the
 * notification address are stored in Script Properties by `setup()`.
 *
 * Deploy: see receiver/umc-intake/README.md.
 */

const QUIZ_VERSION = "umc-quiz-v3";
const SHEET_NAME = "Solicitações";
const MAX_BODY_BYTES = 5000;
const MAX_PER_HOUR = 60; // Global cap against spam floods.

const ENUMS = {
  person: { self: "Para si", family: "Para familiar" },
  urgency: { no: "Sem sinais agora", unsure: "NÃO SABE (alertado p/ 192)" },
  symptoms: {
    breath: "Cansaço ou falta de ar",
    chest_pain: "Dor ou aperto no peito",
    dizziness: "Tontura ou quase desmaio",
    several: "Mais de um sinal",
    none: "Nenhum ou não sabe",
  },
  history: {
    stenosis: "Estenose aórtica ou TAVI",
    murmur: "Sopro no coração",
    coronary: "Cateterismo ou angioplastia",
    no: "Ainda não / não lembra",
  },
  age: {
    under65: "< 65",
    "65to74": "65–74",
    "75plus": "75+",
    unsure: "Não informou",
  },
  coverage: {
    insurance: "Convênio",
    private: "Particular",
    unsure: "Não sabe",
  },
};
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];
const HEADER = [
  "Recebido em",
  "Status",
  "Nome",
  "WhatsApp",
  "Cidade",
  "Para quem",
  "Sinais agora",
  "Sinais ao esforço",
  "Médico já falou",
  "Idade",
  "Atendimento",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "Consentimento",
  "Versão do quiz",
  "requestId",
];
const REQUEST_ID_COLUMN = HEADER.length;

/** Run once from the editor. Creates the private Sheet and stores settings. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let sheetId = props.getProperty("SHEET_ID");
  if (!sheetId) {
    const file = SpreadsheetApp.create("UMC TAVI — Solicitações (privado)");
    sheetId = file.getId();
    props.setProperty("SHEET_ID", sheetId);
  }
  if (!props.getProperty("NOTIFY_EMAIL"))
    props.setProperty("NOTIFY_EMAIL", Session.getEffectiveUser().getEmail());
  const sheet = getSheet_();
  console.log("Planilha pronta: " + sheet.getParent().getUrl());
}

function doGet() {
  return json_({ status: "ok" });
}

function doPost(e) {
  try {
    const raw = e && e.postData ? e.postData.contents : "";
    if (!raw || raw.length > MAX_BODY_BYTES) return reject_("size");
    let body;
    try {
      body = JSON.parse(raw);
    } catch (err) {
      return reject_("json");
    }
    // Honeypot: pretend success so bots don't retry, store nothing.
    if (body.website) return json_({ status: "accepted" });
    const lead = validate_(body);
    if (!lead) return reject_("invalid");

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return reject_("busy");
    try {
      const sheet = getSheet_();
      if (alreadyStored_(sheet, lead.requestId))
        return json_({ status: "accepted" });
      if (!underRateLimit_()) return reject_("rate");
      sheet.appendRow(toRow_(lead));
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
    notify_(lead);
    return json_({ status: "accepted" });
  } catch (err) {
    // Never log request content: it holds personal and health data.
    console.error("intake_error " + (err && err.name));
    return reject_("server");
  }
}

function validate_(b) {
  if (!b || typeof b !== "object") return null;
  if (b.quizVersion !== QUIZ_VERSION) return null;
  if (b.consent !== true) return null;
  if (!/^[0-9a-f-]{36}$/i.test(String(b.requestId || ""))) return null;
  if (!/^[\w.-]{1,40}$/.test(String(b.consentVersion || ""))) return null;
  const a = b.answers || {};
  for (const key of ["person", "urgency", "symptoms", "history", "age"])
    if (!Object.prototype.hasOwnProperty.call(ENUMS[key], a[key])) return null;
  // Server-side guard: urgent cases must never enter the ordinary queue.
  if (a.urgency === "yes") return null;
  if (
    a.coverage !== undefined &&
    !Object.prototype.hasOwnProperty.call(ENUMS.coverage, a.coverage)
  )
    return null;
  const c = b.contact || {};
  const name = cleanText_(c.name);
  const city = cleanText_(c.city);
  const phone = String(c.phone || "");
  if (name.length < 2 || name.length > 100) return null;
  if (city.length < 2 || city.length > 100) return null;
  if (!/^[1-9][0-9]9[0-9]{8}$/.test(phone)) return null;
  const attribution = {};
  const src = b.attribution && typeof b.attribution === "object" ? b.attribution : {};
  for (const key of UTM_KEYS) {
    const value = src[key];
    if (typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value))
      attribution[key] = value;
  }
  return {
    requestId: b.requestId.toLowerCase(),
    consentVersion: b.consentVersion,
    answers: a,
    name: name,
    city: city,
    phone: phone,
    attribution: attribution,
  };
}

function cleanText_(value) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Prevent spreadsheet formula injection from free-text fields.
function safeCell_(value) {
  const text = String(value == null ? "" : value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function toRow_(lead) {
  const a = lead.answers;
  const phone = lead.phone;
  return [
    Utilities.formatDate(new Date(), "America/Sao_Paulo", "yyyy-MM-dd HH:mm"),
    a.urgency === "unsure" ? "PRIORIDADE: não soube responder sinais de alerta" : "Novo",
    safeCell_(lead.name),
    "(" + phone.slice(0, 2) + ") " + phone.slice(2, 7) + "-" + phone.slice(7),
    safeCell_(lead.city),
    ENUMS.person[a.person],
    ENUMS.urgency[a.urgency],
    ENUMS.symptoms[a.symptoms],
    ENUMS.history[a.history],
    ENUMS.age[a.age],
    a.coverage ? ENUMS.coverage[a.coverage] : "",
  ]
    .concat(UTM_KEYS.map((key) => lead.attribution[key] || ""))
    .concat(["Sim (" + lead.consentVersion + ")", QUIZ_VERSION, lead.requestId]);
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (!id) throw new Error("NotConfigured");
  const book = SpreadsheetApp.openById(id);
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADER);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADER.length).setFontWeight("bold");
  }
  return sheet;
}

function alreadyStored_(sheet, requestId) {
  const last = sheet.getLastRow();
  if (last < 2) return false;
  return Boolean(
    sheet
      .getRange(2, REQUEST_ID_COLUMN, last - 1, 1)
      .createTextFinder(requestId)
      .matchEntireCell(true)
      .findNext(),
  );
}

function underRateLimit_() {
  const cache = CacheService.getScriptCache();
  const key = "count_" + Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
  const count = Number(cache.get(key) || 0);
  if (count >= MAX_PER_HOUR) return false;
  cache.put(key, String(count + 1), 3700);
  return true;
}

// Email carries no name, phone or answers: those stay in the private Sheet.
function notify_(lead) {
  const props = PropertiesService.getScriptProperties();
  const to = props.getProperty("NOTIFY_EMAIL");
  if (!to) return;
  const url = SpreadsheetApp.openById(props.getProperty("SHEET_ID")).getUrl();
  const priority = lead.answers.urgency === "unsure";
  try {
    MailApp.sendEmail({
      to: to,
      subject:
        (priority ? "[Prioridade] " : "") + "Nova solicitação — página TAVI UMC",
      body:
        "Uma nova solicitação chegou pela página revian.com.br/tavi-umc.\n\n" +
        (priority
          ? "A pessoa não soube dizer se tem sinais de alerta agora. Priorize o contato.\n\n"
          : "") +
        "Abra a planilha privada para ver os dados e encaminhar ao UMC em até 1 dia útil:\n" +
        url +
        "\n\nReferência: " +
        lead.requestId.slice(0, 8),
    });
  } catch (err) {
    // The request is already stored; a failed email must not reject it.
    console.error("notify_error " + (err && err.name));
  }
}

function reject_(reason) {
  return json_({ status: "rejected", reason: reason });
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
