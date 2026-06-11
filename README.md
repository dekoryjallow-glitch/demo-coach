# demo-coach

Postet Nachrichten **als Bot** (`demo-coach`) in Slack – nicht im Namen eines Users.

## Warum dieses Skript?

Wenn Nachrichten über den Claude-Slack-Connector gesendet werden, nutzt dieser
ein **User-Token**. Slack postet dann zwangsläufig **im Namen des Users** (z. B.
`deko`), nur mit dem Zusatz „Sent using @Claude". Damit Nachrichten als **Bot**
erscheinen, müssen sie über das **Bot-Token** der `demo-coach`-App per
`chat.postMessage` gesendet werden. Genau das macht dieses Skript.

## Einmalige Einrichtung der Slack-App

1. Gehe zu <https://api.slack.com/apps> und öffne die App **demo-coach**.
2. Unter **OAuth & Permissions → Scopes → Bot Token Scopes** folgenden Scope hinzufügen:
   - `chat:write`
   - (optional, um in beliebige öffentliche Kanäle zu posten: `chat:write.public`)
3. App **(neu) installieren** im Workspace (Button „Install to Workspace" / „Reinstall").
4. Das **Bot User OAuth Token** kopieren (beginnt mit `xoxb-`).
5. Den Bot in den Zielkanal einladen: in Slack im Kanal `/invite @demo-coach`
   (war hier bereits erfolgt).

## Lokale Konfiguration

```bash
cp .env.example .env
# .env öffnen und SLACK_BOT_TOKEN=xoxb-... eintragen
npm install
```

Das Token wird aus der Umgebungsvariable `SLACK_BOT_TOKEN` gelesen und steht
**nie** im Code oder im Repo (`.env` ist in `.gitignore`).

## Verwendung

Token bereitstellen (z. B. `export $(grep -v '^#' .env | xargs)` oder via dotenv-runner),
dann:

```bash
# Token-Check: zeigt, als wer gepostet würde
SLACK_BOT_TOKEN=xoxb-... npm run test:auth

# Nachricht als Bot in einen Kanal posten
SLACK_BOT_TOKEN=xoxb-... node bin/post.js "#demo-coach-deko" "Hallo aus dem Bot 🤖"

# In einem Thread antworten
SLACK_BOT_TOKEN=xoxb-... node bin/post.js C0123ABC "Antwort" --thread 1700000000.000100
```

## Programmatische Nutzung

```js
import { postMessage } from "./src/slack.js";

await postMessage({
  channel: "#demo-coach-deko",
  text: "Testnachricht – jetzt wirklich als Bot ✅",
});
```

## Fehlerbehebung

| Slack-Fehlercode      | Ursache / Lösung                                                         |
| --------------------- | ------------------------------------------------------------------------ |
| `not_in_channel`      | Bot ist nicht im Kanal → `/invite @demo-coach` im Kanal ausführen.       |
| `missing_scope`       | Scope `chat:write` fehlt → in der App ergänzen und App neu installieren. |
| `invalid_auth`        | Token falsch/abgelaufen → `xoxb-` Token neu kopieren.                     |
| `channel_not_found`   | Kanal-ID/-Name prüfen; bei privaten Kanälen Bot einladen.                |
