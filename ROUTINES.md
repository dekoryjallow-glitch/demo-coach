# Anpassung der geplanten Web-Routinen

Beide demo-coach-Routinen laufen als geplante **Claude-Code-Web-Sessions**.
Bisher posten sie ihr Ergebnis über den Claude-Slack-Connector → die Nachricht
erscheint dann unter **deinem** Namen. Damit sie als **Bot** posten, muss der
Versand-Schritt im Routine-Prompt durch einen Aufruf dieses Skripts ersetzt
werden.

## Was im Routine-Prompt geändert wird

**Vorher** (typische Formulierung im Routine-Prompt):

> „… und poste die Zusammenfassung in den Kanal #… auf Slack."

**Nachher** – stattdessen diesen Baustein in den Routine-Prompt einsetzen:

```text
Poste das Ergebnis NICHT über den Slack-Connector (das würde es in meinem
Namen senden). Sende es stattdessen als Bot über das Skript im Repo demo-coach:

  node bin/post.js "<KANAL-ID>" "<DEINE NACHRICHT>"

Das Repo ist in dieser Session bereits ausgecheckt, ein npm install ist NICHT
nötig (null Dependencies). Das Bot-Token liegt in der Umgebungsvariable
SLACK_BOT_TOKEN. Mehrzeilige Texte als ein Argument in Anführungszeichen
übergeben. Bei Fehler den Slack-Fehlercode aus der Ausgabe melden.
```

> Tipp: Falls der Text Anführungszeichen/Sonderzeichen enthält, lieber in eine
> Datei schreiben und so senden:
> `node bin/post.js "<KANAL-ID>" "$(cat summary.txt)"`

## Kanal-IDs

Pro Routine die Ziel-Kanal-ID eintragen. Bekannt:

| Kanal              | ID            |
| ------------------ | ------------- |
| `#demo-coach-deko` | `C0B9ZGCBMFU` |

Die ID eines Kanals findest du in Slack über **Kanalname → Channel-Details →
unten „Channel-ID"**, oder per `node bin/auth-test.js` ist zumindest Token &
Bot bestätigt.

## Checkliste pro Routine

- [ ] Routine 1: Versand-Schritt im Prompt durch obigen Baustein ersetzt, Kanal-ID gesetzt
- [ ] Routine 2: Versand-Schritt im Prompt durch obigen Baustein ersetzt, Kanal-ID gesetzt
- [ ] Repo `demo-coach` (Branch mit diesem Skript) ist die Quelle der jeweiligen Routine
- [ ] `SLACK_BOT_TOKEN` ist in der Routine-Umgebung gesetzt (bereits der Fall)
- [ ] Bot `demo-coach` ist in jeden Ziel-Kanal eingeladen (`/invite @demo-coach`)
