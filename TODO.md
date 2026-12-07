# TODO — AI Companion: Nearby

Workflow: Complete tasks strictly in order. After completing a task, create one commit using Conventional Commits. A task is complete only after its result has been verified and checked off in this file.

Stack: Next.js, TypeScript, Supabase with a local fallback, GigaChat with a demo fallback, and an adaptive desktop/mobile UI.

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

- [ ] Define character types: profile, traits, relationships, memory, settings, and current state.
- [ ] Create a seed character profile with a biography and personality.
- [ ] Build the initial character-introduction page.
- [ ] Implement mood calculation based on personality and events.
- [ ] Implement daily character-state changes.
- [ ] Implement a chronological character life-events history.
- [ ] Implement a safe character-reset state.

## 4. Chat and Memory

- [ ] Implement the message model and local chat-history persistence.
- [ ] Build an adaptive chat layout with auto-scroll and message grouping.
- [ ] Implement message sending and a typing indicator.
- [ ] Implement a local demo responder without external APIs.
- [ ] Add types and rules for extracting long-term memory from user messages.
- [ ] Implement display and management of saved memories.
- [ ] Account for mood and memory in demo-responder replies.
- [ ] Add send-error handling and a response retry action.

## 5. GigaChat and Adaptation

- [ ] Connect a server-side GigaChat client through environment variables.
- [ ] Implement an AI-layer contract with GigaChat/demo switching.
- [ ] Build the system prompt from the profile, mood, memory, and recent history.
- [ ] Keep GigaChat credentials and secrets safely hidden on the server.
- [ ] Implement timeout handling and 4xx/5xx error fallback to demo mode.
- [ ] Adapt parameters based on explicitly recorded user actions.
- [ ] Add an adaptation-settings screen with weights and explanations of data influence.
- [ ] Reset adaptation to seed parameters.

## 6. Persistence and Supabase

- [ ] Define the Supabase schema for profiles, chats, memories, moods, and adaptation.
- [ ] Add a database migration and seed data.
- [ ] Implement a repository layer with shared Supabase/local-storage interfaces.
- [ ] Connect message persistence to the repository.
- [ ] Connect memory, mood, and life-story persistence.
- [ ] Fall back to local storage when Supabase is unavailable.
- [ ] Reset all user data with confirmation.

## 7. News

- [ ] Define the news-item and source models.
- [ ] Add a local seed collection of news with dates and links.
- [ ] Build a news page for local and country-level content.
- [ ] Filter news according to the character's interests.
- [ ] Adapt interests based on user actions.
- [ ] Link to the original news sources.

## 8. Quality and Documentation

- [ ] Add unit tests for mood, memory, adaptation, and the demo responder.
- [ ] Test switching between Supabase and the local fallback.
- [ ] Add an integration test for the main “send and receive response” flow.
- [ ] Add tests for adaptive behavior with changed data.
- [ ] Run desktop/mobile smoke tests for the key screens.
- [ ] Run the final build and fix type and lint errors.
- [ ] Expand the README with architecture, setup, demo mode, and limitations.
- [ ] Add an AI usage log listing tools and decisions.
- [ ] Add screenshots of the final interface to the README.
