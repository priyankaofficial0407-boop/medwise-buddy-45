import { describe, expect, it } from "vitest";
import { isValidEmail, isValidPassword, passwordStrength } from "@/lib/validation";

describe("isValidEmail", () => {
  it("accepts valid emails", () => {
    expect(isValidEmail("user@example.com")).toBe(true);
    expect(isValidEmail("first.last+tag@sub.example.co.in")).toBe(true);
  });

  it("rejects invalid emails", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("missing@domain")).toBe(false);
    expect(isValidEmail("double..dot@example.com")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
    expect(isValidEmail("user@.com")).toBe(false);
    expect(isValidEmail("a".repeat(260) + "@example.com")).toBe(false);
  });
});

describe("isValidPassword", () => {
  it("requires length and a number", () => {
    expect(isValidPassword("short1")).toBe(false);
    expect(isValidPassword("longenoughbutnonumber")).toBe(false);
    expect(isValidPassword("longenough1")).toBe(true);
  });
});

describe("passwordStrength", () => {
  it("classifies weak passwords", () => {
    expect(passwordStrength("short")).toBe("weak");
    expect(passwordStrength("password")).toBe("weak");
  });

  it("classifies medium passwords", () => {
    expect(passwordStrength("password1")).toBe("medium");
  });

  it("classifies strong passwords", () => {
    expect(passwordStrength("Password1!")).toBe("strong");
  });
});
