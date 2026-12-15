// Prioritised.io feedback: emails a short note from Siftr, Spottr or the About page to James.
// Deployed in Supabase under the slug "clever-worker" (named before it could be changed), so the site calls /functions/v1/clever-worker.
// Public on purpose (verify_jwt = false): visitors are not signed in. Protected by an origin check,
// a hidden honeypot field and a rate limit (public.feedback_allow, see supabase/feedback.sql).
// Nothing is stored except a daily-changing hash of the sender's IP address, kept for one day.
// Secret needed: RESEND_API_KEY (Edge Functions > Secrets in the Supabase dashboard).

const TO = "james@prioritised.io";
const FROM = "Prioritised feedback <feedback@prioritised.io>";
const ORIGINS = ["https://prioritised.io", "https://www.prioritised.io"];
const SUPABASE_URL = "https://fkbkztfuixncadzmospz.supabase.co";
// Public key, the same one the site uses. Only used to call feedback_allow.
const PUBLISHABLE_KEY = "sb_publishable_WT_X9lelgViZwBUOEs1tcA_fGmmLMwb";
const SOURCES: Record<string, string> = { siftr: "Siftr", spottr: "Spottr", about: "About page" };
const RATINGS: Record<string, string> = { very: "Very useful", somewhat: "Somewhat", not_yet: "Not yet" };

function cors(origin: string | null): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Vary": "Origin",
  };
}

function reply(status: number, body: unknown, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
}

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "";
}

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return reply(405, { error: "method" }, origin);
  if (!origin || !ORIGINS.includes(origin)) return reply(403, { error: "origin" }, origin);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply(400, { error: "json" }, origin); }

  // Honeypot: people never see this field, so anything in it is a bot. Pretend it worked.
  if (clean(body.website, 200)) return reply(200, { ok: true }, origin);

  const source = clean(body.source, 20);
  const rating = clean(body.rating, 20);
  const message = clean(body.message, 4000);
  const email = clean(body.email, 254);
  const page = clean(body.page, 300);
  if (!SOURCES[source]) return reply(400, { error: "source" }, origin);
  if (rating && !RATINGS[rating]) return reply(400, { error: "rating" }, origin);
  if (!rating && !message) return reply(400, { error: "empty" }, origin);
  if (email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return reply(400, { error: "email" }, origin);

  // Rate limit: 5 an hour from one address, 200 a day in total.
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const who = await sha256(`${ip}|${new Date().toISOString().slice(0, 10)}|prioritised-feedback`);
  const allow = await fetch(`${SUPABASE_URL}/rest/v1/rpc/feedback_allow`, {
    method: "POST",
    headers: { apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_who: who }),
  });
  if (!allow.ok) return reply(500, { error: "limit_check" }, origin);
  if ((await allow.json()) !== true) return reply(429, { error: "busy" }, origin);

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return reply(500, { error: "config" }, origin);

  const label = SOURCES[source];
  const subject = `${label} feedback${rating ? `: ${RATINGS[rating]}` : ""}`;
  const lines = [`From: ${label}`];
  if (rating) lines.push(`How useful: ${RATINGS[rating]}`);
  lines.push("", message || "(No note, rating only.)", "");
  lines.push(email ? `Reply to: ${email}` : "No email left, so no reply is possible.");
  if (page) lines.push(`Page: ${page}`);
  const text = lines.join("\n");

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [TO], subject, text, ...(email ? { reply_to: email } : {}) }),
  });
  if (!sent.ok) {
    console.error("Resend refused", sent.status, await sent.text());
    return reply(502, { error: "send" }, origin);
  }
  return reply(200, { ok: true }, origin);
});
