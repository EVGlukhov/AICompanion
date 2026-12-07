import { describe, expect, it } from "vitest";
import {
  applyExplicitAdaptationAction,
  resetAdaptationWeights,
  seedAdaptationWeights,
} from "@/lib/adaptation/action-adaptation";

describe("explicit adaptation", () => {
  it("increases warmth for an explicit warm-response action", () => {
    const next = applyExplicitAdaptationAction(
      resetAdaptationWeights(),
      "prefer-warm-response",
    );
    expect(next.responseWarmth).toBe(seedAdaptationWeights.responseWarmth + 5);
  });

  it("produces changed weights for repeated explicit actions", () => {
    const warm = applyExplicitAdaptationAction(
      resetAdaptationWeights(),
      "prefer-warm-response",
    );
    const warmer = applyExplicitAdaptationAction(warm, "prefer-warm-response");
    expect(warmer.responseWarmth).toBeGreaterThan(warm.responseWarmth);
  });

  it("resets all weights to seed values", () => {
    expect(resetAdaptationWeights()).toEqual(seedAdaptationWeights);
  });
});
