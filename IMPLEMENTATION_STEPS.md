# WhatsApp AI Chatbot – Implementation & Render Deployment Steps

## 1. Overview
This document lists the concrete steps to take the WhatsApp AI chatbot from zero to production on Render. It assumes:
- WhatsApp Business API access (Meta BSP already configured).
- OpenAI API access (GPT‑4o mini or compatible model).
- Target stack: Node.js backend (Express/NestJS), optional Python microservices, Redis for session state, PostgreSQL (Render managed) for persistence.

## 2. Prerequisites & Local Setup
1. **Clone repo & install toolchain**
   - Node.js 20+, npm or pnpm, Python 3.11 (if using Python tools), Docker (optional for local infra parity).
2. **Environment file**
   - Create `.env` **locally only** with placeholders:
     ```ini
     WHATSAPP_API_TOKEN=<your_whatsapp_token>
     OPENAI_API_KEY=<your_openai_key>
     META_PHONE_NUMBER_ID=<meta_phone_id>
     META_APP_ID=<meta_app_id>
     META_APP_SECRET=<meta_app_secret>
     WEBHOOK_VERIFY_TOKEN=<random_string>
     REDIS_URL=<redis_connection>
     DATABASE_URL=<postgres_connection>
     DYNAMICS_CLIENT_ID=<guid>
     DYNAMICS_CLIENT_SECRET=<secret>
     DYNAMICS_TENANT_ID=<tenant_guid>
     DYNAMICS_RESOURCE_URL=https://yourorg.crm.dynamics.com
     ```
   - Never commit real secrets. Render will store the production values as environment variables.
3. **Package structure (current repo)**
   - `/src/config` – environment loader & shared config
   - `/src/controllers` – webhook + property API handlers
   - `/src/services` – WhatsApp, OpenAI, property search, lead scoring
   - `/src/data` – seed property inventory (replace with live DB/API later)
   - `/src/utils` – logger, text parsers, error helpers
   - `/render.yaml` – Render blueprint for deployment
4. **Install dependencies**
   - Example commands:
     - `npm install` at repo root for workspaces
     - `pip install -r apps/tools/requirements.txt` for Python services

## 3. Core Implementation Steps
1. **Webhook & Messaging Layer**
   - Build Express/NestJS server listening on `/webhook` (GET for validation w/ `WEBHOOK_VERIFY_TOKEN`, POST for messages).
   - Implement signature verification using Meta headers for authenticity.
   - Normalize inbound payloads (text, media) and persist conversation context in Redis keyed by WhatsApp phone number.

2. **Conversation Orchestrator & AI Gateway**
   - Write intent router (rule-based + LLM classification) that routes to:
     - Property search tool
     - Pricing/availability FAQ
     - Lead capture flow
     - Human escalation queue
   - Integrate OpenAI via `OPENAI_API_KEY`, enforce guardrails (temperature caps, max tokens, safety prompts).
   - Add function/tool calling for structured responses that feed property DB queries.

3. **Lead Management & CRM Sync**
   - Create service for Microsoft Dynamics 365 using client credentials.
   - Map chatbot lead fields → Dynamics Lead entity, include conversation transcript snippet.
   - Implement lead scoring (simple rules + LLM scoring) before sync; log each sync result for analytics.

4. **Property Data Access**
   - Expose property inventory via REST/GraphQL service.
   - Allow filters (location, price range, bedrooms) and include media URLs for rich replies.
   - During prototyping, seed sample listings in `src/data/properties.js` and keep them synced with the property search endpoint (`GET /properties/search`).

5. **Scheduling & Escalation**
   - Integrate calendar/booking service or internal availability API.
   - When confidence score < threshold or user requests agent → send notification (Teams/email) and mark in CRM.

6. **Analytics & Dashboard**
   - Capture events (message latency, lead conversions, LLM tokens) in Postgres or ClickHouse.
   - Build simple admin UI (Next.js) for transcripts, prompt tweaks, KPI charts.

7. **Testing Matrix**
   - Unit tests (Jest/Pytest) for parsers, prompt builders, CRM adapters.
   - Integration tests using mock WhatsApp payloads + sandbox numbers.
   - LLM regression set (50+ scenarios) evaluated automatically before deployment.

## 4. Render Deployment Steps
1. **Repository & Branching**
   - Push code to GitHub/GitLab. Ensure `render.yaml` (Render Blueprint) or manual service config exists.
2. **Render Services**
   - **Web Service** (Node backend)
     - Build command: `npm install && npm run build`
     - Start command: `npm run start:prod`
     - Instance type: start with Starter Plus; enable autoscaling once traffic grows.
   - **Background Worker (optional)** for async jobs (CRM sync, analytics).
   - **Redis**: use Render Managed Redis or external provider.
   - **PostgreSQL**: provision Render Managed PostgreSQL; copy `DATABASE_URL` into env.
3. **Environment Variables on Render**
   - Add all secrets from `.env` with real values via Render dashboard or `render.yaml` sync (marked as `sync: false`). Never embed tokens in code.
4. **Webhook URL**
   - After Render deploy, copy the public HTTPS URL (e.g., `https://chatbot-api.onrender.com/webhook`) into Meta WhatsApp configuration (callback & verify token).
5. **Health & Scaling**
   - Configure health checks (`/healthz`).
   - Enable autoscaling (CPU>60%/memory) and set concurrency limits.
   - Monitor logs & metrics via Render dashboard + external alerting (PagerDuty/Slack).
6. **CI/CD**
   - Enable auto-deploy on `main` with manual approval for production.
   - Run lint/tests in Render Build or GitHub Actions before deploy.

## 5. Post-Deployment Checklist
- Validate webhook verification from Meta succeeds.
- Run end-to-end WhatsApp chats covering TOR scenarios.
- Confirm CRM entries created with correct metadata.
- Review Render metrics: response time <2s P95, uptime ≥99.9%.
- Schedule performance & conversion report generation after launch window.

## 6. Security & Compliance Notes
- Rotate `WHATSAPP_API_TOKEN` periodically; store in Render + Secrets Manager if using cloud provider.
- Log only necessary PII; encrypt sensitive fields at rest.
- Honor opt-out/consent flows; store consent timestamps in database.
- Document incident response + rollback procedures before go-live.
