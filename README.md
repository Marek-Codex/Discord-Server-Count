<div align="center">

# Discord Server Count

**One question. One OAuth flow. One number.**

[![Live app](https://img.shields.io/badge/live-discord--server--count.vercel.app-3CA0FF?style=for-the-badge&logo=vercel&logoColor=white)](https://discord-server-count.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-07111C?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-3CA0FF?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-5865F2?style=flat-square&logo=typescript&logoColor=white)
![Discord OAuth](https://img.shields.io/badge/Discord-OAuth2-5865F2?style=flat-square&logo=discord&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-deployed-07111C?style=flat-square&logo=vercel)
![Stars](https://img.shields.io/github/stars/Marek-Codex/Discord-Server-Count?style=flat-square&color=F0B35A&label=Stars)
[![Twitch](https://img.shields.io/badge/Twitch-marekcodex-A03CFF?style=flat-square&logo=twitch&logoColor=white)](https://twitch.tv/marekcodex)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20Plexus%20Forge-3CA0FF?style=flat-square&logo=kofi&logoColor=white)](https://ko-fi.com/marekcodex)

![README visits](https://count.getloli.com/@marek-codex.discord-server-count?theme=booru-lewd)

![Discord Server Count social card](./public/og-image.png)

</div>

Discord Server Count is a deliberately tiny web app that tells you how many
Discord servers your account belongs to.

No account system. No settings maze. No dashboard-industrial complex quietly
assembling a council in the next room. Discord hands over the guild list, the
app counts it, and you get the number.

## How It Works

```mermaid
flowchart LR
    visitor([You]) -->|Log in| oauth[Discord OAuth2]
    oauth -->|identify + guilds| callback[Callback counts guilds & discards token]
    callback -. successful count .-> redis[(Upstash Redis)]
    callback -->|Encrypted profile + count| result([Server-rendered result on /])
```

1. You sign in through Discord OAuth.
2. During the callback, the server fetches your basic profile and guild list, counts the guilds, and discards the OAuth access token.
3. Only your profile and count are sealed in an encrypted cookie.
4. `/` renders your result and the footer total directly on the server—no guild list or access token ever reaches the browser.

Wicked elaborate, I know.

## Privacy

The app requests only Discord's `identify` and `guilds` scopes.

- Your password, messages, and billing information are never requested.
- Your Discord OAuth access token is used once during the callback and immediately discarded.
- Only your basic profile and server count live in an encrypted, HTTP-only session cookie.
- The guild list is counted on the server and is never sent to the browser.
- Redis stores one aggregate statistic: the number of counts generated.
- There is no user-account database.

## Architecture

```text
src/
├── app/
│   ├── callback/route.ts  Discord OAuth callback, count, and session seal
│   ├── login/route.ts     OAuth entry point
│   ├── logout/route.ts    Session cleanup
│   ├── client.tsx         Plexus canvas and info dialog
│   ├── globals.css        Access-node styling
│   ├── layout.tsx         Root layout and server-rendered footer
│   └── page.tsx           Login and resolved server-count view
└── server.ts              Config, Discord API, encrypted cookie, and Redis stats

public/                    Favicon and Open Graph social card
```

Zero extra abstraction layers: one server module, one client module, three
OAuth route handlers, and `/` handles both states without client API
waterfalls or extra routes.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js App Router |
| UI | React |
| Language | TypeScript |
| Authentication | Discord OAuth2 |
| Session | AES-256-GCM encrypted cookie |
| Aggregate stats | Upstash Redis |
| Hosting | Vercel |

## Run Locally

Requirements:

- Node.js 20.9 or newer
- A Discord application
- Redis is optional; development falls back to `data/stats.json`

Add this redirect URI in the
[Discord Developer Portal](https://discord.com/developers/applications):

```text
http://localhost:3000/callback
```

Copy `.env.example` to `.env.local`, then fill in:

```env
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret
DISCORD_REDIRECT_URI=http://localhost:3000/callback
SESSION_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Quality Checks

```bash
npm run check   # TypeScript + ESLint
npm run build   # Production build
```

## Deploy

Vercel detects Next.js automatically. Production needs:

- `DISCORD_CLIENT_ID`
- `DISCORD_CLIENT_SECRET`
- `DISCORD_REDIRECT_URI`
- `SESSION_SECRET`
- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`

The production callback URL must also be registered in Discord:

```text
https://discord-server-count.vercel.app/callback
```

## Stats & Star History

<div align="center">

<a href="https://www.star-history.com/#Marek-Codex/Discord-Server-Count&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Marek-Codex/Discord-Server-Count&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=Marek-Codex/Discord-Server-Count&type=Date" />
    <img alt="Discord Server Count Star History Chart" src="https://api.star-history.com/svg?repos=Marek-Codex/Discord-Server-Count&type=Date" width="600" />
  </picture>
</a>

![Last Commit](https://img.shields.io/github/last-commit/Marek-Codex/Discord-Server-Count?style=flat-square&color=3CA0FF&label=Last%20Commit)
![Repo Size](https://img.shields.io/github/repo-size/Marek-Codex/Discord-Server-Count?style=flat-square&color=A03CFF&label=Repo%20Size)
![Commit Activity](https://img.shields.io/github/commit-activity/m/Marek-Codex/Discord-Server-Count?style=flat-square&color=4ED6A7&label=Commits%2Fmo)

</div>

> The README badges and anime counter are external images served by Shields.io and Moe Counter; the counter tracks image loads, not unique visitors or installs.

## Credit

Inspired by
[NobreHD/Discord-Server-Count](https://github.com/NobreHD/Discord-Server-Count),
with a different stack and a mildly suspicious access-node coat of paint.

## Community & Support

Built by **MarekCodex** under **Plexus Forge** for the **Codex Plexus** community (*Guardians of Codex*).

- **Twitch:** [twitch.tv/marekcodex](https://twitch.tv/marekcodex)
- **Hub:** [marekcodex.tv](https://marekcodex.tv)
- **Ko-fi:** [ko-fi.com/marekcodex](https://ko-fi.com/marekcodex)
