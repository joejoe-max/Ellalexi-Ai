# EllaBrief standalone backend

Deploy this directory as the backend web service root. Runtime: Node.js 22+. Build command: `npm install`; start command: `npm start`.

Set `FRONTEND_ORIGIN` to the deployed frontend origin(s), comma-separated. Health check path: `/health`.

## AI provider order

The default reasoning chain for legal and document work is:

1. **Gemini** — primary (`GEMINI_API_KEY`, optionally `GEMINI_ANALYSIS_MODELS`)
2. **Groq** — first fallback (`GROQ_API_KEY`; optional comma-separated `GROQ_REASONING_MODELS`)
3. **OpenRouter** — final requested fallback (`OPENROUTER_API_KEY`, default model `openrouter/free`; override with `OPENROUTER_REASONING_MODEL`)

Ask Ella follow-ups prefer Groq, then Gemini and OpenRouter. Public Daily Tea news explanations can also use Gemini's OpenAI-compatible endpoint (`FREE_GATEWAY_BASE_URL`, default model `gemini-3.5-flash-lite`) with the separate `FREE_GATEWAY_API_KEY`. It does not reuse `GEMINI_API_KEY`. Stage order can be configured with `AI_PROVIDER_ORDER_<STAGE>`; see `.env.example`. The existing Meta Muse integration remains available as a final compatibility fallback.

Providers are tried in order when a provider is unavailable, rate-limited, times out, returns an empty/truncated response, or fails EllaBrief's response validation. A provider-specific authentication/configuration failure also moves to the next configured provider. The application accepts an analysis only after the existing EllaBrief validation succeeds. The free-tier Gemini route may use prompts and responses to improve Google's models, so the router excludes it from all document and legal-assistant stages even if an override names it. News prompts contain public headline and feed excerpt data only.

JSON output is adapted per provider: Gemini receives its native JSON response configuration; Meta Muse receives JSON-object mode; Groq and OpenRouter use schema-constrained output where supported and retry with JSON-object mode if the provider rejects that format. The same application-level validation remains authoritative.

The Gemini OCR models can be configured separately with `GEMINI_OCR_MODELS`; the analysis chain uses `GEMINI_ANALYSIS_MODELS`. Both fall back to `GEMINI_MODELS` if their dedicated setting is absent.

## Environment variables

See [`.env.example`](./.env.example). Do not commit real API keys. Add the keys in the backend hosting dashboard and redeploy.

## Endpoints

- `/api/documents/analyze`
- `/api/documents/ask`
- `/api/documents/extract`
- `/api/legal/verify`
- `/api/news/feed?category=latest|law|business|government|technology|world`
- `/api/news/explain`

Analysis and follow-up endpoints stream server-sent events.
