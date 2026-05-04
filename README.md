# WhatsApp Chatbot

A WhatsApp chatbot powered by Claude AI (Anthropic) using Meta's WhatsApp Cloud API.

## Features

- Responds to WhatsApp messages using Claude AI
- Maintains per-user conversation history (last 20 messages)
- `/reset` command to clear conversation history
- Health check endpoint

## Prerequisites

- Node.js 18+
- A [Meta Developer App](https://developers.facebook.com/) with WhatsApp enabled
- An [Anthropic API key](https://console.anthropic.com/)

## Setup

1. **Clone and install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in your credentials in `.env`:

   | Variable | Description |
   |---|---|
   | `PORT` | Server port (default: 3000) |
   | `WHATSAPP_PHONE_NUMBER_ID` | From Meta Developer Console |
   | `WHATSAPP_ACCESS_TOKEN` | From Meta Developer Console |
   | `WEBHOOK_VERIFY_TOKEN` | Any secret string you choose |
   | `ANTHROPIC_API_KEY` | From Anthropic Console |

3. **Run the server**

   ```bash
   # Production
   npm start

   # Development (auto-reload)
   npm run dev
   ```

4. **Expose via ngrok (for local development)**

   ```bash
   ngrok http 3000
   ```

   Use the ngrok HTTPS URL as your webhook URL in the Meta Developer Console:
   `https://<your-ngrok-url>/webhook`

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/webhook` | Meta webhook verification |
| `POST` | `/webhook` | Incoming WhatsApp messages |
| `GET` | `/health` | Health check |

## Commands

| Command | Description |
|---|---|
| `/reset` | Clear your conversation history |

## Project Structure

```
src/
├── index.js      # Express server entry point
├── webhook.js    # WhatsApp webhook handler
├── whatsapp.js   # Meta WhatsApp Cloud API client
└── claude.js     # Anthropic Claude AI integration
```
