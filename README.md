# Demo Coach

**Minimal Slack bot utility for sending messages under a bot identity.**

Demo Coach uses Slack's `chat.postMessage` API with a bot token. It is useful when an automation should post as a dedicated bot instead of using a connected user's identity.

> **Status:** Small workflow utility. No external runtime dependencies and no hosted service.

## Why it exists

Some Slack connectors act with a user token and therefore publish messages under the connected user's name. Demo Coach provides an explicit bot-token path for automations that need a separate, recognizable sender.

## Requirements

- Node.js 18 or newer
- A Slack app with a bot user
- Bot scope `chat:write`
- Environment variable `SLACK_BOT_TOKEN`
- The bot must be invited to the target channel

## Setup

Clone the repository:

```powershell
git clone https://github.com/dekoryjallow-glitch/demo-coach.git
cd demo-coach
Copy-Item .env.example .env
```

Set the token locally:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
```

Do not commit the real token.

No `npm install` is required because the utility uses the `fetch` implementation included with Node.js 18+.

## Verify the bot identity

```powershell
node bin/auth-test.js
```

This checks which Slack bot identity is associated with the configured token without sending a message.

## Send a message

Use a Slack channel ID where possible:

```powershell
node bin/post.js "C0123456789" "Hello from Demo Coach"
```

Reply in a thread:

```powershell
node bin/post.js "C0123456789" "Thread reply" --thread "1700000000.000100"
```

Programmatic use:

```javascript
import { postMessage } from "./src/slack.js";

await postMessage({
  channel: "C0123456789",
  text: "Automated briefing completed."
});
```

## Slack app configuration

1. Create or open a Slack app at [api.slack.com/apps](https://api.slack.com/apps).
2. Add the bot scope `chat:write`.
3. Reinstall the app after changing scopes.
4. Store the Bot User OAuth Token locally as `SLACK_BOT_TOKEN`.
5. Invite the bot to every destination channel.

Use `chat:write.public` only when posting to public channels without inviting the bot is an intentional requirement.

## Automation integration

See [ROUTINES.md](./ROUTINES.md) for a generic pattern that makes scheduled or agent-driven workflows use this bot utility instead of a user-based Slack connector.

## Security

- Never commit Slack tokens.
- Prefer channel IDs over names.
- Grant only the scopes the workflow needs.
- Rotate the token immediately if it is exposed.
- Keep sensitive message content out of logs.

## Common Slack errors

| Error | Meaning |
| --- | --- |
| `not_in_channel` | Invite the bot to the destination channel |
| `missing_scope` | Add the required bot scope and reinstall the app |
| `invalid_auth` | Rotate or replace the configured token |
| `channel_not_found` | Check the channel ID and bot access |

## Scope

Demo Coach is a focused integration utility and reference implementation. It is not presented as a standalone product.