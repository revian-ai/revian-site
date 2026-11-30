// First-party aggregate events only. No advertising SDK, IDs, answers, contact,
// URL, referrer, attribution or result classification in the event payload.
const EVENTS = new Set([
  "quiz_started",
  "question_viewed",
  "question_completed",
  "emergency_exit",
  "contact_form_shown",
  "submission_attempted",
  "submitted",
  "submission_failed",
  "demo_completed",
]);
const STEP_EVENTS = new Set(["question_viewed", "question_completed"]);
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];
export function funnelEvent(name, step) {
  if (!EVENTS.has(name)) return null;
  const event = { event: name, version: 1 };
  if (STEP_EVENTS.has(name)) {
    if (!Number.isInteger(step) || step < 1 || step > 6) return null;
    event.step = step;
  }
  return event;
}
export function campaignAttribution(search) {
  const params = new URLSearchParams(search);
  const campaign = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    // Campaign codes only: discard free text, email/URLs and phone-like numbers.
    if (
      value &&
      /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value) &&
      !/\d{7,}/.test(value.replace(/[-_]/g, ""))
    )
      campaign[key] = value;
  }
  return campaign;
}
export function createTracker({ mode, endpoint, origin, send, onEvent }) {
  let target;
  try {
    const parsed = new URL(endpoint, origin);
    if (
      endpoint &&
      parsed.origin === origin &&
      parsed.protocol === "https:" &&
      !parsed.search &&
      !parsed.hash &&
      !parsed.username &&
      !parsed.password
    )
      target = parsed.href;
  } catch {
    /* Disabled without an explicit same-origin endpoint. */
  }
  return (name, step) => {
    const event = funnelEvent(name, step);
    if (!event) return;
    if (mode === "preview") {
      onEvent?.(event);
      return;
    }
    if (mode !== "live" || !target) return;
    // Measurement must never interrupt the contact flow. No automatic retry.
    try {
      Promise.resolve(
        send(target, {
          method: "POST",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(event),
          keepalive: true,
        }),
      ).catch(() => {});
    } catch {
      /* Contact remains usable if telemetry fails. */
    }
  };
}
