import { describe, expect, it } from "vitest";
import { clampMessage, clientKey, createRateLimiter, MAX_MESSAGE_CHARS } from "./chat-guard";

describe("createRateLimiter", () => {
  it("allows up to the limit per window and per client, then asks to wait", () => {
    let t = 0;
    const limiter = createRateLimiter(2, 60_000, () => t);
    expect([limiter.hit("a"), limiter.hit("a")]).toEqual([0, 0]);
    expect(limiter.hit("a")).toBe(60);
    expect(limiter.hit("b")).toBe(0);
    t = 45_000;
    expect(limiter.hit("a")).toBe(15);
    t = 60_000;
    expect(limiter.hit("a")).toBe(0);
  });
});

describe("clientKey", () => {
  it("uses the first forwarded address", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientKey(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientKey(new Headers())).toBe("unknown");
  });
});

it("clamps long messages", () => {
  expect(clampMessage("hola")).toBe("hola");
  expect(clampMessage("x".repeat(MAX_MESSAGE_CHARS + 50))).toHaveLength(MAX_MESSAGE_CHARS);
});
