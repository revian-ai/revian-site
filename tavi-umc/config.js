// Live intake: Google Apps Script receiver (source in receiver/umc-intake/).
// The endpoint is public by nature; storage and recipient stay private in the
// script's properties. Set mode to "preview" to stop all submissions.
export const CONFIG = Object.freeze({
  mode: "live",
  endpoint:
    "https://script.google.com/macros/s/AKfycbzf2PW3W5Z7s13M-nzVu-B0g9373-cWWMcvbPfJ1wtkNPtyOSCXXLLDceDro7PuvxrMpw/exec",
  consentVersion: "umc-contact-v3",
  // Filled only when UMC's clinical reviewer approves (name, CRM, date).
  clinicalApproval: null,
  // Revian's decision on 2026-11-30 to launch while clinical review is pending.
  operatorApproval: Object.freeze({
    version: "umc-quiz-v3",
    approvedBy: "Revian (operação)",
    date: "2026-11-30",
    clinicalReview: "pending",
  }),
  analyticsEndpoint: "",
});
