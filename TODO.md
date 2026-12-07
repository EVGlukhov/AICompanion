# TODO — AI Companion: Nearby

Workflow: Complete tasks strictly in order. After completing a task, create one commit using Conventional Commits. A task is complete only after its result has been verified and checked off in this file.

Stack: Next.js, TypeScript, Supabase with a local fallback, YandexGPT with a demo fallback, and an adaptive desktop/mobile UI.

## 1. Base Repository Setup

- [x] Initialize a Next.js + TypeScript project at the repository root.
- [x] Configure ESLint and project formatting.
- [x] Add base npm scripts for dev, build, lint, and test.
- [x] Configure GitHub Pages deployment for the static Next.js build.
- [x] Add Docker Compose configuration for local development.
- [x] Configure VS Code/Copilot extensions and Canvas preview infrastructure.
- [x] Create the initial `app`, `components`, `lib`, `types`, and `tests` folder structure.
- [x] Create a basic `README.md` with the project purpose, stack, and setup instructions.
- [x] Create the initial project health-check screen.
- [x] Add `.env.example` for all external services.
- [x] Create the first application architecture blueprint and data-flow overview.

## 2. Design and Shared Layout

- [x] Define the visual system: colors, typography, spacing, and states.
- [x] Build an adaptive application shell for desktop and mobile.
- [x] Add navigation between the Chat, Life, News, and Settings sections.
- [x] Implement loading, empty-screen, and interface error states.
- [x] Add a character-status component for mood and activity.
- [x] Adapt the layout for narrow screens and verify the main breakpoints.

## 3. Character Model

- [x] Define character types: profile, traits, relationships, memory, settings, and current state.
- [x] Create a seed character profile with a biography and personality.
- [x] Build the initial character-introduction page.
- [x] Implement mood calculation based on personality and events.
- [x] Implement daily character-state changes.
- [x] Implement a chronological character life-events history.
- [x] Implement a safe character-reset state.

## 4. Chat and Memory

- [x] Implement the message model and local chat-history persistence.
- [x] Build an adaptive chat layout with auto-scroll and message grouping.
- [x] Implement message sending and a typing indicator.
- [x] Implement a local demo responder without external APIs.
- [x] Add types and rules for extracting long-term memory from user messages.
- [x] Implement display and management of saved memories.
- [x] Account for mood and memory in demo-responder replies.
- [x] Add send-error handling and a response retry action.

## 5. YandexGPT and Adaptation

- [x] Connect a server-side YandexGPT client through environment variables.
- [x] Implement an AI-layer contract with YandexGPT/demo switching.
- [x] Build the system prompt from the profile, mood, memory, and recent history.
- [x] Keep YandexGPT credentials and secrets safely hidden on the server.
- [x] Implement timeout handling and 4xx/5xx error fallback to demo mode.
- [x] Adapt parameters based on explicitly recorded user actions.
- [x] Add an adaptation-settings screen with weights and explanations of data influence.
- [x] Reset adaptation to seed parameters.

## 6. Persistence and Supabase

- [x] Define the Supabase schema for profiles, chats, memories, moods, and adaptation.
- [x] Add a database migration and seed data.
- [x] Implement a repository layer with shared Supabase/local-storage interfaces.
- [x] Connect message persistence to the repository.
- [x] Connect memory, mood, and life-story persistence.
- [x] Fall back to local storage when Supabase is unavailable.
- [x] Reset all user data with confirmation.

## 7. News

- [x] Define the news-item and source models.
- [x] Add a local seed collection of news with dates and links.
- [x] Build a news page for local and country-level content.
- [x] Filter news according to the character's interests.
- [x] Adapt interests based on user actions.
- [x] Link to the original news sources.

## 8. Quality and Documentation

- [x] Add unit tests for mood, memory, adaptation, and the demo responder.
- [x] Test switching between Supabase and the local fallback.
- [x] Add an integration test for the main “send and receive response” flow.
- [x] Add tests for adaptive behavior with changed data.
- [x] Run desktop/mobile smoke tests for the key screens.
- [x] Run the final build and fix type and lint errors.
- [x] Expand the README with architecture, setup, demo mode, and limitations.
- [x] Add an AI usage log listing tools and decisions.
- [x] Add screenshots of the final interface to the README.
