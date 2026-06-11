#!/usr/bin/env node
import { scheduleMessage } from "../src/slack.js";

/**
 * CLI: Nachricht als demo-coach Bot für einen späteren Zeitpunkt planen.
 *
 *   node bin/schedule.js "<KanalID>" "<UNIX_TS>" "<Nachricht>"
 *   node bin/schedule.js C0B9ZGCBMFU 1781230000 "Briefing in 15 Min ..."
 *
 * Voraussetzung: Umgebungsvariable SLACK_BOT_TOKEN (xoxb-...) ist gesetzt.
 * Mehrzeilige Texte als EIN Argument in Anführungszeichen übergeben.
 */
async function main() {
  const [channel, postAt, text] = process.argv.slice(2);

  if (!channel || !postAt || !text) {
    console.error(
      'Verwendung: node bin/schedule.js "<KanalID>" "<UNIX_TS>" "<Nachricht>"'
    );
    process.exit(2);
  }

  try {
    const res = await scheduleMessage({ channel, postAt, text });
    const when = new Date(Number(postAt) * 1000).toISOString();
    console.log(
      `✅ Als Bot geplant in ${res.channel} für ${when} (scheduled_message_id: ${res.scheduled_message_id})`
    );
  } catch (err) {
    console.error(`❌ Fehler beim Planen: ${err.message}`);
    if (err.data?.error) console.error(`   Slack-Fehlercode: ${err.data.error}`);
    process.exit(1);
  }
}

main();
