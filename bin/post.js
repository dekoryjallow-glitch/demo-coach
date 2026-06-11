#!/usr/bin/env node
import { postMessage } from "../src/slack.js";

/**
 * CLI: Nachricht als demo-coach Bot posten.
 *
 *   node bin/post.js "#demo-coach-deko" "Hallo aus dem Bot 🤖"
 *   node bin/post.js C0123ABC "Antwort im Thread" --thread 1700000000.000100
 *
 * Voraussetzung: Umgebungsvariable SLACK_BOT_TOKEN (xoxb-...) ist gesetzt.
 */
function parseArgs(argv) {
  const positional = [];
  let threadTs;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--thread" || arg === "-t") {
      threadTs = argv[++i];
    } else {
      positional.push(arg);
    }
  }
  return { channel: positional[0], text: positional[1], threadTs };
}

async function main() {
  const { channel, text, threadTs } = parseArgs(process.argv.slice(2));

  if (!channel || !text) {
    console.error(
      'Verwendung: node bin/post.js "<#kanal|KanalID>" "<Nachricht>" [--thread <ts>]'
    );
    process.exit(2);
  }

  try {
    const res = await postMessage({ channel, text, threadTs });
    console.log(`✅ Gesendet als Bot in ${res.channel} (ts: ${res.ts})`);
  } catch (err) {
    console.error(`❌ Fehler beim Senden: ${err.message}`);
    if (err.data?.error) console.error(`   Slack-Fehlercode: ${err.data.error}`);
    process.exit(1);
  }
}

main();
