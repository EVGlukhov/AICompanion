# AI usage log

## Tool usage

- GitHub Copilot assisted with Next.js setup, component decomposition, Tailwind configuration, tests, documentation, and repository structure.
- VS Code diagnostics and TypeScript/Pylance checks were used to validate contracts and resolve errors.
- Browser smoke checks covered desktop and mobile chat, life, news, and settings routes.

## Development decisions

- Demo mode remains functional without external credentials.
- YandexGPT secrets stay server-only and are never exposed as public environment variables.
- Supabase is optional; the repository falls back to local storage on unavailable configuration or requests.
- Character and chat state use explicit domain contracts and avoid framework coupling in core logic.
- News interests change only through explicit source-open actions.
