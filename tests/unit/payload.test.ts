import { describe, expect, it } from "vitest";
import { hasRole, isEditor, isFinance, isSuperAdmin } from "@/access";
import { slugify } from "@/lib/utils";

const user = (role: string) => ({ id: 1, role, email: "x@example.org", collection: "users" }) as never;

describe("role helpers", () => {
  it("treats a missing user as no access", () => {
    expect(isEditor(null)).toBe(false);
    expect(isFinance(undefined)).toBe(false);
  });

  it("gives super admins every role", () => {
    const admin = user("super-admin");
    expect(isSuperAdmin(admin)).toBe(true);
    expect(isEditor(admin)).toBe(true);
    expect(isFinance(admin)).toBe(true);
  });

  it("keeps editors and finance apart", () => {
    expect(isEditor(user("editor"))).toBe(true);
    expect(isFinance(user("editor"))).toBe(false);
    expect(isFinance(user("finance"))).toBe(true);
    expect(isEditor(user("finance"))).toBe(false);
  });

  it("rejects unknown roles", () => {
    expect(hasRole(user("guest"), "editor")).toBe(false);
  });
});

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Hope & Healing 2024!")).toBe("hope-and-healing-2024");
    expect(slugify("  Mothers and Newborns First ")).toBe("mothers-and-newborns-first");
  });

  it("strips accents", () => {
    expect(slugify("Café Ọmọ")).toBe("cafe-omo");
  });
});
