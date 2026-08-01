# Using Demo Coach in automated routines

This guide shows how an automated workflow can send or schedule a Slack message through the Demo Coach bot utility instead of a user-based Slack connector.

## Prerequisites

- The repository is available to the automation.
- Node.js 18 or newer is installed.
- `SLACK_BOT_TOKEN` is available as an environment variable.
- The bot is invited to the destination channel.
- The destination channel ID is known.

## Send immediately

Add an explicit delivery instruction to the automation:

```text
Send the final result through the Demo Coach bot utility:

  node bin/post.js "C0123456789" "<FINAL MESSAGE>"

Do not use a user-based Slack connector for the final delivery.
The bot token is read from the SLACK_BOT_TOKEN environment variable.
If Slack rejects the request, return the Slack error code.
```

Replace `C0123456789` with the destination channel ID.

## Schedule a message

For workflows that use the included scheduling command:

```text
Calculate the intended delivery time as a Unix timestamp in seconds and run:

  node bin/schedule.js "C0123456789" "<UNIX_TIMESTAMP>" "<FINAL MESSAGE>"

Use only the Demo Coach bot utility for delivery.
If scheduling fails, return the Slack error code.
```

## Recommended automation rule

Include a clear delivery boundary in every routine:

```text
The workflow may use connected tools to research and prepare the result.
For the final Slack delivery, use only the Demo Coach bot utility.
Never expose SLACK_BOT_TOKEN in output, files, logs or prompts.
```

## Verification checklist

- [ ] `node bin/auth-test.js` confirms the expected bot identity
- [ ] The target is a Slack channel ID, not an ambiguous channel name
- [ ] The bot is a member of the destination channel
- [ ] The token has only the required scopes
- [ ] A test message succeeds before enabling a schedule
- [ ] Errors are reported without printing the token

## Security notes

The bot token must stay outside the repository. Store it in the secret-management feature of the automation environment and rotate it immediately if it is exposed.