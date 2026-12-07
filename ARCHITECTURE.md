# Architecture

## Goals

AI Companion: Nearby keeps UI, domain contracts, side effects, and external integrations in separate boundaries. The implementation should remain usable with local demo data and fall back cleanly when YandexGPT or Supabase is unavailable.

## Layers

```mermaid
flowchart TD
  Route[App Router route] --> Component[Feature component]
  Component --> UseCase[Application use case]
  UseCase --> AI[AI adapter]
  UseCase --> Repo[Persistence repository]
  UseCase --> Adapt[Adaptation rules]
  AI --> YandexGPT[YandexGPT server client]
  AI --> Demo[Demo responder]
  Repo --> Supabase[Supabase]
  Repo --> Local[Local storage fallback]
  Adapt --> State[Character and user state]
```

- `app/`: route composition, layouts, metadata, loading, and error surfaces
- `components/`: presentation and interaction components grouped by feature
- `types/`: framework-independent domain contracts
- `lib/ai/`: AI provider contract, prompt assembly, YandexGPT adapter, and demo responder
- `lib/persistence/`: shared repository contract plus Supabase and local implementations
- `lib/adaptation/`: explicit user-action rules and parameter updates
- `tests/unit/`: isolated domain and adapter behavior
- `tests/integration/`: cross-layer application flows

## Chat data flow

1. A chat component captures a message and sends it to an application use case.
2. The use case loads profile, mood, memory, and recent history from persistence.
3. The AI layer builds a system prompt and dispatches to YandexGPT or the demo responder.
4. The returned message is saved with the updated chat history.
5. Memory extraction and adaptation run only from typed, explicit application events.
6. The UI renders optimistic message state, loading, retry, and error states.

YandexGPT credentials remain server-only. Client components must use an API route or server action rather than importing the YandexGPT adapter.

## Persistence flow

The application uses one repository interface for profiles, chats, memories, moods, life events, and adaptation settings.

- Supabase is selected when valid configuration is present and reachable.
- Local storage is used for demo mode and is the fallback when Supabase is unavailable.
- Repository errors are normalized so UI and AI layers receive the same result shapes.
- All destructive operations require an explicit reset action and confirmation.

## Character and adaptation flow

Character state is derived from profile, traits, relationships, memory, mood, and chronological events. Mood is calculated by domain rules and updates after recorded events or explicit user actions.

Adaptation consumes explicit action records only. It updates named weights and retains seed parameters for reset. UI explanations must show what data influenced a result.

## Cross-cutting rules

- Components receive domain data through props and do not contain external API calls.
- Server-only secrets must never be exported from `NEXT_PUBLIC_*` variables.
- Demo mode must remain functional without external credentials.
- Loading, empty, error, and retry states are first-class UI states.
- Static Pages builds must not depend on server runtime APIs.
- All external boundaries expose stable contracts and tests before UI integration.
