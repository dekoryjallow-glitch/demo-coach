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
| `#daily-briefing`  | `C0B4F0MDYCV` |

Die ID eines Kanals findest du in Slack über **Kanalname → Channel-Details →
unten „Channel-ID"**, oder per `node bin/auth-test.js` ist zumindest Token &
Bot bestätigt.

## Routine 1 – Demo-Briefing (geplante Erinnerung)

Diese Routine nutzt bereits das Bot-Token via `chat.scheduleMessage`. Das eigentliche
Problem: Der Agent greift gelegentlich doch zum **Slack-Connector** (MCP-Tool), und
der postet zwangsläufig in deinem Namen. Zwei Anpassungen beheben das zuverlässig:

1. **Schritt 4c** durch den Skript-Aufruf ersetzen (mit Validierung statt rohem curl):

   ```text
   c. Plane die Nachricht als Bot über das Skript im Repo demo-coach. Berechne
      post_at = Demo-Start minus 15 Minuten als Unix-Timestamp (Sekunden) und rufe auf:

         node bin/schedule.js "C0B9ZGCBMFU" "<UNIX_TS>" "<NACHRICHT>"

      Das Repo ist in dieser Session bereits ausgecheckt, kein npm install nötig.
      Das Bot-Token kommt aus SLACK_BOT_TOKEN. Mehrzeilige Nachricht als EIN
      Argument in Anführungszeichen übergeben.
   d. Gibt das Skript keinen Erfolg ("✅ ...") zurück, melde mir den Fehlercode aus
      der Ausgabe.
   ```

2. **Neue Regel** am Ende des Prompts ergänzen (verhindert den Connector):

   ```text
   WICHTIG: Sende/plane NIE über den Slack-Connector bzw. Slack-MCP-Tools
   (z. B. slack_send_message / slack_schedule_message) – diese posten in MEINEM
   Namen. Ausschließlich das Bot-Skript node bin/schedule.js verwenden, damit die
   Nachricht als Bot demo-coach erscheint.
   ```

## Routine 3 – Morning Metrics (Call-Statistik, MRR, Contract Value)

Neue tägliche Routine: werktags (Mo–Fr) um **07:00 Uhr** ein kompaktes
Kennzahlen-Update in **#daily-briefing** (`C0B4F0MDYCV`) posten. Anders als
Routine 1 wird hier **sofort** beim Auslösen der Session gepostet (kein
`scheduleMessage`), weil die Web-Routine selbst schon auf 07:00 Mo–Fr getaktet
ist.

### Einrichtung der Web-Routine

- Neue geplante Claude-Code-Web-Session anlegen, Quelle = Repo `demo-coach`,
  Branch `claude/slack-session-9yk2kl` (bzw. der gemergte Stand).
- Zeitplan: **Mo–Fr, 07:00 Uhr** (Zeitzone Europe/Berlin).
- `SLACK_BOT_TOKEN` muss in der Routine-Umgebung gesetzt sein (bereits der Fall).
- Bot `demo-coach` muss in `#daily-briefing` eingeladen sein (`/invite @demo-coach`).

### Routine-Prompt (zum Einfügen)

```text
Du bist der demo-coach. Erstelle mein tägliches Kennzahlen-Update und poste es
als Bot in Slack.

1. Daten aus HubSpot holen (über den HubSpot-Connector):
   a. Call-Statistik: Anrufe (Call-Engagements) des letzten Werktags und der
      letzten 7 Werktage. Zähle Gesamtzahl, verbundene Calls
      (hs_call_disposition = verbunden/Termin) und die summierte Gesprächsdauer
      (hs_call_duration). Vergleiche gestern vs. 7-Werktage-Schnitt.
   b. MRR: Summe der monatlich wiederkehrenden Umsätze aus aktiven/gewonnenen
      Abo-Deals (Deal-Property hs_mrr; falls leer, monatliches amount der
      laufenden Subscriptions). Zeige aktuellen MRR und Delta zum Vormonat.
   c. Contract Value: Gesamt-Vertragswert der offenen Pipeline und der in
      diesem Monat gewonnenen Deals (Deal-Property hs_tcv, ersatzweise Summe
      amount). Optional ARR (hs_arr) ergaenzen, falls verfuegbar.

2. Nachricht im folgenden Format bauen (Zahlen einsetzen, deutsches
   Datumsformat, EUR mit Tausenderpunkt):

   :bar_chart: *Moin <@U08QKFGLYLR> – deine Morning Metrics*
   _<Wochentag, TT. Monat JJJJ>_

   :telephone_receiver: *Call-Statistik*
   • Gestern: <n> Calls · <n> verbunden · <min> Min Gespraechszeit
   • Ø letzte 7 Werktage: <n> Calls/Tag · <n> verbunden

   :moneybag: *MRR*
   • Aktuell: <x.xxx> € · Δ Vormonat: <±y> €

   :page_facing_up: *Contract Value*
   • Offene Pipeline: <x.xxx> €
   • Gewonnen (Monat): <x.xxx> €

3. Poste das Ergebnis NICHT ueber den Slack-Connector (das wuerde es in meinem
   Namen senden). Sende es stattdessen als Bot ueber das Skript im Repo
   demo-coach:

     node bin/post.js "C0B4F0MDYCV" "<DEINE NACHRICHT>"

   Das Repo ist in dieser Session bereits ausgecheckt, kein npm install noetig.
   Das Bot-Token liegt in SLACK_BOT_TOKEN. Mehrzeilige Nachricht als EIN
   Argument in Anfuehrungszeichen uebergeben. Bei Fehler den Slack-Fehlercode
   aus der Ausgabe melden.

WICHTIG: Sende NIE ueber den Slack-Connector bzw. Slack-MCP-Tools – diese
posten in MEINEM Namen. Ausschliesslich node bin/post.js verwenden, damit die
Nachricht als Bot demo-coach erscheint.
```

> Hinweis: Da die Web-Routine selbst auf Mo–Fr 07:00 getaktet ist, wird hier
> `bin/post.js` (Sofortversand) genutzt, nicht `bin/schedule.js`.

## Checkliste pro Routine

- [ ] Routine 1: Versand-Schritt im Prompt durch obigen Baustein ersetzt, Kanal-ID gesetzt
- [ ] Routine 2: Versand-Schritt im Prompt durch obigen Baustein ersetzt, Kanal-ID gesetzt
- [ ] Routine 3: Neue Web-Routine (Mo–Fr 07:00) angelegt, postet Call-Statistik/MRR/Contract Value nach #daily-briefing via bin/post.js
- [ ] Repo `demo-coach` (Branch mit diesem Skript) ist die Quelle der jeweiligen Routine
- [ ] `SLACK_BOT_TOKEN` ist in der Routine-Umgebung gesetzt (bereits der Fall)
- [ ] Bot `demo-coach` ist in jeden Ziel-Kanal eingeladen (`/invite @demo-coach`)
