# EllaBrief standalone backend

Deploy this directory as the Render service root. Runtime: Node.js 22+. Build command: `npm install`; start command: `npm start`.

Set `FRONTEND_ORIGIN` to the deployed frontend origin(s), comma-separated. Configure `GEMINI_API_KEY`, `GROQ_API_KEY`, and `OPENROUTER_API_KEY`. Health check path: `/health`.

Endpoints: `/api/documents/analyze`, `/api/documents/ask`, `/api/documents/extract`, and `/api/legal/verify`. Analysis and follow-up endpoints stream server-sent events.
