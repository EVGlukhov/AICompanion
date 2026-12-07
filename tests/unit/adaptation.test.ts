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

  it("resets all weights to seed values", () => {
    expect(resetAdaptationWeights()).toEqual(seedAdaptationWeights);
  });
});
