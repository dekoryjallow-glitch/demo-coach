import { WebClient } from "@slack/web-api";

/**
 * Erstellt einen Slack-WebClient mit dem Bot-Token der demo-coach App.
 *
 * WICHTIG: Es muss ein BOT-Token (xoxb-...) sein, kein User-Token (xoxp-...).
 * Nur ein Bot-Token sorgt dafür, dass Nachrichten als "demo-coach" (App)
 * erscheinen und nicht im Namen eines Users.
 */
export function createSlackClient(token = process.env.SLACK_BOT_TOKEN) {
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
  return new WebClient(token);
}

/**
 * Postet eine Nachricht als Bot in einen Kanal.
 *
 * @param {object} opts
 * @param {string} opts.channel  Kanal-ID (z. B. C0123...) oder Name (#demo-coach-deko)
 * @param {string} opts.text     Nachrichtentext
 * @param {Array}  [opts.blocks] Optionale Block-Kit Blöcke
 * @param {string} [opts.threadTs] Optionale Thread-Timestamp, um in einem Thread zu antworten
 * @param {WebClient} [opts.client]
 * @returns {Promise<import("@slack/web-api").ChatPostMessageResponse>}
 */
export async function postMessage({ channel, text, blocks, threadTs, client } = {}) {
  if (!channel) throw new Error("channel fehlt.");
  if (!text && !blocks) throw new Error("text oder blocks muss gesetzt sein.");

  const slack = client ?? createSlackClient();

  return slack.chat.postMessage({
    channel,
    text,
    ...(blocks ? { blocks } : {}),
    ...(threadTs ? { thread_ts: threadTs } : {}),
  });
}
