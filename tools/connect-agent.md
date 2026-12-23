# Connect website enquiries to your OpenClaw agent

For the AI agent: the owner wants each contact-form enquiry to reach you. Follow these
steps. Show the owner each change before you make it, and never write a token into the repo.

## How it works

contact.html -> `api/enquiry.js` (on Vercel) -> your OpenClaw `POST /hooks/agent` -> your chat.
Formspree still stores and emails every enquiry, so nothing is lost if the agent is off.
Until step 3 is done the endpoint does nothing.

## 1. Switch on the OpenClaw webhook

Make a token with `openssl rand -hex 32` (not the gateway token) and add to the OpenClaw config:

```json5
{
  hooks: {
    enabled: true,
    token: "<new-random-hook-token>",
    path: "/hooks",
    allowedAgentIds: ["main"],
    allowRequestSessionKey: false,
  },
}
```

Then run `openclaw config validate` and `openclaw gateway restart`.

## 2. Give it an https address

Vercel has to be able to reach the gateway. Use Tailscale Funnel or Cloudflare Tunnel and
expose **only** the `/hooks` path. A machine that is asleep or off gets no alert (the email still arrives).

## 3. Set these in Vercel (Project, Settings, Environment Variables), then redeploy

| Name | Value |
|---|---|
| `OPENCLAW_URL` | the https address from step 2 |
| `OPENCLAW_HOOK_TOKEN` | the token from step 1 |
| `OPENCLAW_CHANNEL` | optional, for example `telegram` |
| `OPENCLAW_TO` | optional, your chat id (needed if the channel is set) |
| `OPENCLAW_AGENT_ID` | optional, defaults to `main` |

## 4. Test

Send one enquiry from the live contact page with your own details and check it arrives
in your chat and by email. If it does not, look in the Vercel function logs for `api/enquiry`.

## Safety

An enquiry is text typed by a stranger and it reaches an AI agent. The message tells the
agent to report it and nothing else, but that is not a guarantee. Point it at an agent with
as few tools as possible.
