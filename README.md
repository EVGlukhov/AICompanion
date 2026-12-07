# AI Companion: Nearby

AI Companion: Nearby is an adaptive desktop and mobile companion application. It combines character state, chat memory, local news, and an optional YandexGPT integration with a safe demo fallback.

## Stack

- Next.js App Router
- React and TypeScript
- Supabase with local persistence fallback
- YandexGPT with demo responder fallback
- Docker Compose for local development
- GitHub Pages for static deployment
- ESLint and Prettier

## Project structure

- `app`: Next.js routes and layouts
- `components`: UI, layout, chat, character, and news components
- `lib`: AI, persistence, and adaptation integrations
- `types`: framework-independent domain contracts
- `tests`: unit and integration tests
- `.github/extensions`: Copilot Canvas design preview

See [Architecture](ARCHITECTURE.md) for layers and data-flow boundaries.

## Local development

Install dependencies:

```bash
npm install
```

Start the Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

With Docker Compose:

```bash
npm run docker:up
```

Stop the containers:

```bash
npm run docker:down
```

## Quality checks

```bash
npm run check
npm run build
npm run test
```

- `check`: format, lint, and TypeScript validation
- `build`: production Next.js build
- `test`: Node test runner entry point

## GitHub Pages

The project includes a GitHub Actions workflow for static deployment:

```bash
npm run build:pages
```

The generated `out` directory is published to GitHub Pages. Deployment runs automatically from `main` through `.github/workflows/deploy-pages.yml`.

## Credential security

YandexGPT credentials are read only on the server from `YANDEX_API_KEY` and `YANDEX_FOLDER_ID`. These values must never be added to `NEXT_PUBLIC_*` variables or imported into client components.

Supabase public configuration is limited to the URL and anonymous key. This app uses anonymous Supabase Auth; never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code.

To enable Supabase persistence:

1. Set `NEXT_PUBLIC_PERSISTENCE_PROVIDER="supabase"` and provide the Supabase URL and anonymous key in `.env.local`.
2. Enable anonymous sign-ins in the Supabase project's Auth settings.
3. Apply `supabase/migrations/202612070001_initial_schema.sql`, `supabase/migrations/202612080001_anonymous_chat_persistence.sql`, `supabase/migrations/202612080002_authenticated_table_grants.sql`, and `supabase/migrations/202612080003_daily_character_stories.sql` in the Supabase SQL Editor.

Each browser gets its own anonymous user and can only access rows belonging to that user. Anonymous users cannot recover their data or sync it across devices.

## Demo mode and limitations

Demo mode works without YandexGPT credentials or Supabase configuration. Chat replies use a local responder, and character/chat data persist in browser local storage.

## Character mood

Ira's mood changes slightly for a limited set of explicit first-person phrases about the user's wellbeing, and after a new fictional daily story. Ambiguous messages and statements about someone else do not change it. The status card and life history show the cause; the saved mood is also passed to chat responses to gently affect their tone and pace. Mood changes are bounded and do not alter Ira's stable personality.

Limitations:

- YandexGPT requires a valid API key, folder ID, network access, billing, and service-account model access.
- YandexGPT `/api/chat` requires a server runtime; GitHub Pages serves static assets only.
- Supabase persistence requires anonymous sign-ins to be enabled and both SQL migrations to be applied.
- Seed news contains demonstration sources and should be replaced by a real feed.
- The current UI is a functional prototype, not a production moderation or account-management system.

## Screenshots

- [Desktop chat](docs/screenshots/chat-desktop.png)
- [Mobile news](docs/screenshots/news-mobile.png)

Architecture details are in [ARCHITECTURE.md](ARCHITECTURE.md). Development decisions are recorded in [AI_USAGE.md](AI_USAGE.md).

## Development status

The implementation roadmap is maintained in `TODO.md`. External services currently use demo/local fallbacks until their integrations are implemented.
