# Knowledge Innovations – WhatsApp AI Chatbot

Initial scaffolding for the WhatsApp AI chatbot backend. This server exposes the webhook endpoint required by the WhatsApp Business API, proxies user messages through OpenAI for intent handling, and provides hooks for CRM + property data integrations.

## Project Layout
```
├── src
│   ├── config/          # Environment + settings loader
│   ├── controllers/     # Webhook + property handlers
│   ├── routes/          # Express routers (webhook, properties)
│   ├── services/        # AI, WhatsApp, property, lead scoring helpers
│   ├── data/            # Seed property inventory samples
│   ├── utils/           # Logger, NLP helpers
│   └── tests/           # Placeholder for automated tests
├── IMPLEMENTATION_STEPS.md
├── README.md
├── package.json
└── .env                 # Local development secrets (never commit in prod)
```

## Getting Started Locally
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create / update `.env`** with WhatsApp + OpenAI credentials (sample keys already present — replace with secure values).
3. **Start the dev server**
   ```bash
   npm run dev
   ```
   The webhook endpoint will be available at `http://localhost:3000/webhook`.
4. **Expose webhook for Meta sandbox testing** using a tunneling tool (e.g., ngrok):
   ```bash
   ngrok http 3000
   ```
   Copy the public HTTPS URL into the Meta Developer Console along with the `WEBHOOK_VERIFY_TOKEN` value.

### Property Search API (for internal tools / QA)
- **Endpoint:** `GET /properties/search`
- **Query params:** `city`, `neighborhood`, `minPrice`, `maxPrice`, `minBedrooms`, `propertyType`, `availability`
- **Response:** JSON payload listing property cards plus a human-friendly summary string.

Example:
```bash
curl "http://localhost:3000/properties/search?city=Accra&minBedrooms=3"
```

## Deployment on Render
- Use `render.yaml` (provided in repo) or create a Web Service manually.
- Set the build command to `npm install` and the start command to `npm run start`.
- Configure environment variables under Render → Environment → Secrets (never paste tokens directly into files).
- After deployment, update the WhatsApp webhook callback URL to the Render-provided domain.

## Next Steps
- Flesh out CRM integration inside `src/services/leadService.js`.
- Replace the sample property dataset with the live listing database or API.
- Add analytics events + persistence to Postgres/Redis.
- Expand automated tests and add linting to CI/CD prior to launch.
