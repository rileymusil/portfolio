import { describe, expect, it } from "vitest";
import { inferClient, portableTextToPlain } from "@/lib/clients";

describe("inferClient", () => {
  it("names the organization from a title or description", () => {
    expect(inferClient("Kingwood Report: Bridge Dedicated")).toBe(
      "The Kosmin Media Group",
    );
    expect(
      inferClient(
        "Hannah Testimonial",
        "for Wellspring Midwifery Care & Birth Center",
      ),
    ).toBe("Wellspring Birth Center");
    expect(inferClient("About the ATM Midwifery Training Program - 2026")).toBe(
      "Association of Texas Midwives",
    );
    expect(inferClient("PowWow 2024")).toBe("STX Network Royal Rangers");
    expect(inferClient("NC Church Youth Camp Video")).toBe(
      "North Central Church",
    );
    expect(inferClient("Aquarium")).toBe("");
  });

  it("does not match ATM inside other words", () => {
    expect(inferClient("Atmosphere study")).toBe("");
  });
});

describe("portableTextToPlain", () => {
  it("joins span text", () => {
    expect(
      portableTextToPlain([
        { children: [{ text: "Made for" }, { text: " Wellspring" }] },
      ]),
    ).toBe("Made for  Wellspring");
  });
});
