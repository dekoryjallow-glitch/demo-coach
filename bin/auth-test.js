#!/usr/bin/env node
import { slackApi } from "../src/slack.js";

/**
 * Prüft, ob das gesetzte Token gültig ist und ob es ein Bot-Token ist.
 * Gibt aus, als wer die App posten würde.
 *
 *   node bin/auth-test.js
 */
async function main() {
  try {
    const auth = await slackApi("auth.test");
    console.log("✅ Token gültig.");
    console.log(`   Workspace : ${auth.team} (${auth.team_id})`);
    console.log(`   Bot-User  : ${auth.user} (${auth.user_id})`);
    console.log(
      `   Typ       : ${
        auth.bot_id
          ? "Bot-Token ✓"
          : "⚠️  KEIN Bot-Token – Nachrichten würden im Namen eines Users gepostet!"
      }`
    );
  } catch (err) {
    console.error(`❌ Auth fehlgeschlagen: ${err.message}`);
    if (err.data?.error) console.error(`   Slack-Fehlercode: ${err.data.error}`);
    process.exit(1);
  }
}

main();
