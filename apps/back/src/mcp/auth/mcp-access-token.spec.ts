import { describe, expect, it } from "vitest";
import { bearerToken } from "./mcp-access-token";

describe("bearerToken", () => {
  it("reads the token of a Bearer authorization header", () => {
    expect(bearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
    expect(bearerToken("bearer abc")).toBe("abc");
  });

  it("returns null for missing or other schemes", () => {
    expect(bearerToken(undefined)).toBeNull();
    expect(bearerToken("Basic abc")).toBeNull();
    expect(bearerToken("Bearer ")).toBeNull();
  });
});
