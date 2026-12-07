import { afterEach, describe, expect, it, vi } from "vitest";
import { createMessageId } from "@/lib/chat/message-id";

describe("createMessageId", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("generates a UUID using getRandomValues when randomUUID is unavailable", () => {
    vi.stubGlobal("crypto", {
      randomUUID: undefined,
      getRandomValues: (bytes: Uint8Array) => {
        bytes.set(Array.from({ length: 16 }, (_, index) => index));
        return bytes;
      },
    });

    expect(createMessageId()).toBe("00010203-0405-4607-8809-0a0b0c0d0e0f");
  });
});
