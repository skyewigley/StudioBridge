# Studio Bridge

A small Next.js API that sits between n8n Cloud and a legacy booking system. It handles the booking system's login and session refresh, calls it from the server's fixed IP, and returns clean JSON. n8n never sees the booking credentials.

```
n8n Cloud ──HTTPS + API key──▶ Caddy (reverse proxy) ──▶ Next.js bridge ──▶ Booking system
```

- **Caddy** is the only public entry point. It handles HTTPS certificates automatically and rejects any request without the API key before it reaches the app.
- **Bridge** has no public port. It checks the API key again, keeps the booking login server-side, and calls the booking system from the server's IP.

## Requirements

- A VPS with Docker and Docker Compose
- A domain or subdomain with a DNS `A` record pointing at the VPS
- Ports `80` and `443` open (Caddy uses them to issue the certificate)
- The VPS's public IP added to the booking system's IP allowlist

## Environment variables

Copy `.env.example` to `.env` and fill in every value. All of them are required, and the stack won't start if one is missing or invalid.

| Variable | Used by | Description |
| --- | --- | --- |
| `DOMAIN` | Caddy | Public hostname for the bridge, e.g. `bridge.yourstudio.com` |
| `BRIDGE_API_KEY` | Caddy, Bridge | Shared secret n8n sends as `Authorization: Bearer <key>`. At least 32 characters: `openssl rand -hex 32` |
| `BOOKING_API_URL` | Bridge | Base URL of the booking system API |
| `BOOKING_USERNAME` | Bridge | Booking system API username |
| `BOOKING_PASSWORD` | Bridge | Booking system API password |

## Deploy

```bash
git clone <your-fork-url> studio-bridge && cd studio-bridge
cp .env.example .env   # then fill in the values
docker compose up -d --build
```

Caddy gets a TLS certificate on the first request. Both containers restart on failure and on reboot. Check them with:

```bash
docker compose ps
docker compose logs -f
```

To update after pulling new code: `docker compose up -d --build`.

## Connecting n8n

In n8n, create a **Header Auth** credential:

- **Name:** `Authorization`
- **Value:** `Bearer <BRIDGE_API_KEY>`

Use it on every HTTP Request node that calls `https://<DOMAIN>/api/...`.

## Rotating keys

**Bridge API key**

1. Generate a new key: `openssl rand -hex 32`
2. Replace `BRIDGE_API_KEY` in `.env`
3. Run `docker compose up -d`
4. Update the n8n Header Auth credential with the new key

Requests using the old key are rejected from step 3 onward, so rotate when no workflow is scheduled to run.

**Booking system credentials**

1. Change the password in the booking system
2. Update `BOOKING_PASSWORD` (and `BOOKING_USERNAME` if needed) in `.env`
3. Run `docker compose up -d`

## Local development

```bash
npm install
cp .env.example .env   # fill in test values
npm run dev
```

Every route except `/api/health` needs the `Authorization: Bearer <key>` header. Behind Caddy, `/api/health` needs it too.
