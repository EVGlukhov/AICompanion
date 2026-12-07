import { describe, expect, it } from "vitest";
import {
  applyExplicitAdaptationAction,
  isAdaptationWeights,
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

  it("accepts only whole-number weights within the slider range", () => {
    expect(isAdaptationWeights(seedAdaptationWeights)).toBe(true);
    expect(
      isAdaptationWeights({ ...seedAdaptationWeights, memoryInfluence: 101 }),
    ).toBe(false);
    expect(
      isAdaptationWeights({ ...seedAdaptationWeights, newsInterest: 12.5 }),
    ).toBe(false);
  });
});
