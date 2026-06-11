# demo-coach

Postet Nachrichten **als Bot** (`demo-coach`) in Slack – nicht im Namen eines Users.
**Ohne externe Dependencies** (nutzt Node's eingebautes `fetch`, Node ≥ 18).

## Warum dieses Skript?

Wenn Nachrichten über den Claude-Slack-Connector gesendet werden, nutzt dieser
ein **User-Token**. Slack postet dann zwangsläufig **im Namen des Users** (z. B.
`deko`), nur mit dem Zusatz „Sent using @Claude". Damit Nachrichten als **Bot**
erscheinen, müssen sie über das **Bot-Token** der `demo-coach`-App per
`chat.postMessage` gesendet werden. Genau das macht dieses Skript.

## Voraussetzungen

- Node ≥ 18 (für eingebautes `fetch`). **Kein `npm install` nötig.**
- Umgebungsvariable `SLACK_BOT_TOKEN` (Bot-Token, beginnt mit `xoxb-`).
  In den Claude-Code-Web-Sessions ist dieses Token bereits hinterlegt.

## Einmalige Einrichtung der Slack-App

1. <https://api.slack.com/apps> → App **demo-coach** öffnen.
2. **OAuth & Permissions → Bot Token Scopes**: `chat:write`
   (optional `chat:write.public`, um ohne Einladung in öffentliche Kanäle zu posten).
3. App **(neu) installieren** und das **Bot User OAuth Token** (`xoxb-...`) kopieren.
4. Bot in den Zielkanal einladen: `/invite @demo-coach`.

## Verwendung

```bash
# Token-Check: zeigt, als wer gepostet würde
node bin/auth-test.js

# Nachricht als Bot in einen Kanal posten
node bin/post.js "#demo-coach-deko" "Hallo aus dem Bot 🤖"

# In einem Thread antworten
node bin/post.js C0123ABC "Antwort" --thread 1700000000.000100
```

Programmatisch:

```js
import { postMessage } from "./src/slack.js";
await postMessage({ channel: "#demo-coach-deko", text: "Als Bot ✅" });
```

## Einsatz in geplanten Claude-Code-Web-Routinen

Damit eine Routine **als Bot** statt über den Slack-Connector postet, im
Routine-Prompt den Slack-Versand durch einen Aufruf dieses Skripts ersetzen.
Fertiger Baustein zum Einsetzen: siehe [`ROUTINES.md`](./ROUTINES.md).

## Fehlerbehebung

| Slack-Fehlercode    | Ursache / Lösung                                                         |
| ------------------- | ------------------------------------------------------------------------ |
| `not_in_channel`    | Bot ist nicht im Kanal → `/invite @demo-coach` im Kanal ausführen.       |
| `missing_scope`     | Scope `chat:write` fehlt → in der App ergänzen und App neu installieren. |
| `invalid_auth`      | Token falsch/abgelaufen → `xoxb-` Token neu kopieren.                    |
| `channel_not_found` | Kanal-ID/-Name prüfen; bei privaten Kanälen Bot einladen.                |
