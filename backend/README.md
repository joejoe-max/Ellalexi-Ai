# EllaBrief standalone backend

Deploy this directory as the backend web service root. Runtime: Node.js 22+. Build command: `npm install`; start command: `npm start`.

Set `FRONTEND_ORIGIN` to the deployed frontend origin(s), comma-separated. Health check path: `/health`.

## AI provider order

The reasoning and follow-up-answer provider chain is:

1. **Gemini** — primary (`GEMINI_API_KEY`, optionally `GEMINI_ANALYSIS_MODELS`)
2. **Meta Muse** — second fallback (`META_MODEL_API_KEY`, default model `muse-spark-1.3`; override with `META_MODEL_API_MODEL`)
3. **Groq** — third fallback (`GROQ_API_KEY`; optional comma-separated `GROQ_REASONING_MODELS`)
4. **OpenRouter** — final fallback (`OPENROUTER_API_KEY`, default model `openrouter/free`; override with `OPENROUTER_REASONING_MODEL`)

Providers are tried in order when a provider is unavailable, rate-limited, times out, returns an empty/truncated response, or fails EllaBrief's response validation. A provider-specific authentication/configuration failure also moves to the next configured provider. The application accepts an analysis only after the existing EllaBrief validation succeeds.

JSON output is adapted per provider: Gemini receives its native JSON response configuration; Meta Muse receives JSON-object mode; Groq and OpenRouter use schema-constrained output where supported and retry with JSON-object mode if the provider rejects that format. The same application-level validation remains authoritative.

The Gemini OCR models can be configured separately with `GEMINI_OCR_MODELS`; the analysis chain uses `GEMINI_ANALYSIS_MODELS`. Both fall back to `GEMINI_MODELS` if their dedicated setting is absent.

## Environment variables

See [`.env.example`](./.env.example). Do not commit real API keys. Add the keys in the backend hosting dashboard and redeploy.

## Endpoints

- `/api/documents/analyze`
- `/api/documents/ask`
- `/api/documents/extract`
- `/api/legal/verify`

Analysis and follow-up endpoints stream server-sent events.
