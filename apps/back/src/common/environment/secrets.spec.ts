import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getApiUrl, getBetterAuthSecret, getFrontUrl } from "./secrets";

const ENV_KEYS = ["NODE_ENV", "BETTER_AUTH_SECRET", "FRONT_URL", "API_URL"] as const;

describe("production secrets", () => {
  const snapshot: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      snapshot[key] = process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = snapshot[key];
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  describe("getBetterAuthSecret", () => {
    it("accepts a short secret outside production", () => {
      process.env.NODE_ENV = "development";
      process.env.BETTER_AUTH_SECRET = "short";

      expect(getBetterAuthSecret()).toBe("short");
    });

    it("rejects a short secret in production", () => {
      process.env.NODE_ENV = "production";
      process.env.BETTER_AUTH_SECRET = "change-me-in-production";

      expect(() => getBetterAuthSecret()).toThrow(/32 characters/);
    });

    it("accepts a long secret in production", () => {
      process.env.NODE_ENV = "production";
      process.env.BETTER_AUTH_SECRET = "a".repeat(32);

      expect(getBetterAuthSecret()).toBe("a".repeat(32));
    });
  });

  describe("getFrontUrl", () => {
    it("defaults to localhost outside production", () => {
      process.env.NODE_ENV = "development";
      delete process.env.FRONT_URL;

      expect(getFrontUrl()).toBe("http://localhost:4000");
    });

    it("requires FRONT_URL in production", () => {
      process.env.NODE_ENV = "production";
      delete process.env.FRONT_URL;

      expect(() => getFrontUrl()).toThrow(/FRONT_URL/);
    });
  });

  describe("getApiUrl", () => {
    it("defaults to localhost outside production", () => {
      process.env.NODE_ENV = "development";
      delete process.env.API_URL;

      expect(getApiUrl()).toBe("http://localhost:4001");
    });

    it("drops a trailing slash", () => {
      process.env.API_URL = "https://api.example.com/";

      expect(getApiUrl()).toBe("https://api.example.com");
    });

    it("requires API_URL in production", () => {
      process.env.NODE_ENV = "production";
      delete process.env.API_URL;

      expect(() => getApiUrl()).toThrow(/API_URL/);
    });
  });
});
