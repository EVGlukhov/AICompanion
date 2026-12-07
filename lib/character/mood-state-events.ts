import type { CharacterState } from "@/types";

export const CHARACTER_STATE_UPDATED_EVENT =
  "ai-companion:character-state-updated";

export function notifyCharacterStateUpdated(state: CharacterState) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CharacterState>(CHARACTER_STATE_UPDATED_EVENT, {
      detail: state,
    }),
  );
}
