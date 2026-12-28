import { describe, expect, it } from "vitest";
import {
  describeFetchFailure,
  MISSING_CONFIG_DETAIL,
  SanityUnavailableError,
} from "@/lib/sanity/errors";

describe("SanityUnavailableError", () => {
  it("carries the cause so the console shows what actually failed", () => {
    const cause = new Error("Failed to fetch");
    const error = new SanityUnavailableError("could not reach Sanity", {
      cause,
    });
    expect(error.detail).toBe("could not reach Sanity");
    expect(error.message).toBe("could not reach Sanity");
    expect(error.cause).toBe(cause);
    expect(error).toBeInstanceOf(Error);
  });
});

describe("describeFetchFailure", () => {
  it("keeps the original message rather than replacing it", () => {
    expect(describeFetchFailure(new Error("Failed to fetch"))).toContain(
      "Failed to fetch",
    );
  });

  it("names the causes that look identical from the page", () => {
    const described = describeFetchFailure(new Error("boom"));
    /* A browser fetch to Sanity dying mid-flight looks the same whichever of
       these it is, so the message lists them instead of leaving a guess. */
    expect(described).toContain("CORS");
    expect(described).toContain("private");
    expect(described).toContain("paused");
    expect(described).toContain("incident");
  });

  it("copes with something thrown that is not an Error", () => {
    expect(describeFetchFailure("just a string")).toContain("just a string");
    expect(() => describeFetchFailure(undefined)).not.toThrow();
  });
});

describe("MISSING_CONFIG_DETAIL", () => {
  it("names the variable someone has to go and set", () => {
    expect(MISSING_CONFIG_DETAIL).toContain("NEXT_PUBLIC_SANITY_PROJECT_ID");
  });
});
