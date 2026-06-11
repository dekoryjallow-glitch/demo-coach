/**
 * Slack-Anbindung für den demo-coach Bot – ganz ohne externe Dependencies.
 * Nutzt Node's eingebautes fetch (Node >= 18) und ruft die Slack Web API
 * direkt auf. Dadurch läuft das Skript in frischen/ephemeren Containern
 * (z. B. geplante Claude-Code-Web-Sessions) sofort, ohne `npm install`.
 */

const SLACK_API = "https://slack.com/api";

/**
 * Liefert das Bot-Token und validiert es grob.
 *
 * WICHTIG: Es muss ein BOT-Token (xoxb-...) sein, kein User-Token (xoxp-...).
 * Nur ein Bot-Token sorgt dafür, dass Nachrichten als "demo-coach" (App)
 * erscheinen und nicht im Namen eines Users.
 */
export function getBotToken(token = process.env.SLACK_BOT_TOKEN) {
  if (!token) {
    throw new Error(
      "SLACK_BOT_TOKEN ist nicht gesetzt. Lege das Bot-Token (xoxb-...) der " +
        "demo-coach App als Umgebungsvariable an (siehe README / .env.example)."
    );
  }
  if (token.startsWith("xoxp-")) {
    throw new Error(
      "Es wurde ein User-Token (xoxp-...) übergeben. Nachrichten würden dann " +
        "in deinem Namen gepostet. Bitte das Bot-Token (xoxb-...) verwenden."
    );
  }
  return token;
}

/**
 * Ruft eine Slack-Web-API-Methode auf und wirft bei ok:false einen Fehler.
 * @param {string} method z. B. "chat.postMessage" oder "auth.test"
 * @param {object} payload JSON-Body
 * @param {string} [token]
 */
export async function slackApi(method, payload = {}, token = getBotToken()) {
  const res = await fetch(`${SLACK_API}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!data.ok) {
    const err = new Error(`Slack-API-Fehler bei ${method}: ${data.error}`);
    err.data = data;
    throw err;
  }
  return data;
}

/**
 * Postet eine Nachricht als Bot in einen Kanal.
 *
 * @param {object} opts
 * @param {string} opts.channel  Kanal-ID (z. B. C0123...) oder Name (#demo-coach-deko)
 * @param {string} opts.text     Nachrichtentext
 * @param {Array}  [opts.blocks] Optionale Block-Kit Blöcke
 * @param {string} [opts.threadTs] Optionale Thread-Timestamp, um in einem Thread zu antworten
 * @param {string} [opts.token]
 * @returns {Promise<object>} Slack chat.postMessage Antwort
 */
export async function postMessage({ channel, text, blocks, threadTs, token } = {}) {
  if (!channel) throw new Error("channel fehlt.");
  if (!text && !blocks) throw new Error("text oder blocks muss gesetzt sein.");

  return slackApi(
    "chat.postMessage",
    {
      channel,
      ...(text ? { text } : {}),
      ...(blocks ? { blocks } : {}),
      ...(threadTs ? { thread_ts: threadTs } : {}),
    },
    token ?? getBotToken()
  );
}

/**
 * Plant eine Nachricht als Bot für einen späteren Zeitpunkt (chat.scheduleMessage).
 *
 * @param {object} opts
 * @param {string} opts.channel  Kanal-ID (z. B. C0123...) oder Name (#demo-coach-deko)
 * @param {string} opts.text     Nachrichtentext
 * @param {number} opts.postAt   Unix-Timestamp (Sekunden), wann gepostet werden soll
 * @param {Array}  [opts.blocks] Optionale Block-Kit Blöcke
 * @param {string} [opts.token]
 * @returns {Promise<object>} Slack chat.scheduleMessage Antwort
 */
export async function scheduleMessage({ channel, text, postAt, blocks, token } = {}) {
  if (!channel) throw new Error("channel fehlt.");
  if (!text && !blocks) throw new Error("text oder blocks muss gesetzt sein.");
  const ts = Number(postAt);
  if (!Number.isFinite(ts)) throw new Error("postAt muss ein Unix-Timestamp (Sekunden) sein.");
  if (ts <= Math.floor(Date.now() / 1000)) {
    throw new Error("postAt liegt in der Vergangenheit – Slack lehnt das ab.");
  }

  return slackApi(
    "chat.scheduleMessage",
    {
      channel,
      post_at: ts,
      ...(text ? { text } : {}),
      ...(blocks ? { blocks } : {}),
    },
    token ?? getBotToken()
  );
}
