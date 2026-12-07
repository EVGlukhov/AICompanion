import { describe, expect, it } from "vitest";
import {
  extractLongTermMemories,
  mergeUniqueMemories,
} from "@/lib/character/memory";

describe("memory extraction", () => {
  it("extracts an Italian learning goal", () => {
    const extracted = extractLongTermMemories(
      "Я хочу практиковать итальянский",
      new Date("2026-12-07T20:00:00Z"),
    );
    expect(extracted).toHaveLength(1);
    expect(extracted[0].memory.kind).toBe("goal");
  });

  it("deduplicates existing memory content", () => {
    const extracted = extractLongTermMemories(
      "Я люблю итальянский язык",
      new Date("2026-12-07T20:00:00Z"),
    );
    const merged = mergeUniqueMemories(
      extracted.map(({ memory }) => memory),
      extracted,
    );
    expect(merged).toHaveLength(2);
  });
});
