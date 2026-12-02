import { describe, expect, it } from "vitest";
import { mainNav } from "@/content/en";
import { cn, isActivePath } from "@/lib/utils";

describe("cn", () => {
  it("lets later Tailwind classes win", () => {
    expect(cn("px-4 text-muted", "px-7")).toBe("text-muted px-7");
  });

  it("drops falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });
});

describe("isActivePath", () => {
  it("matches home only on /", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/blog", "/")).toBe(false);
  });

  it("matches a section and its detail pages", () => {
    expect(isActivePath("/projects", "/projects")).toBe(true);
    expect(isActivePath("/projects/clean-water", "/projects")).toBe(true);
  });

  it("does not match a different route that shares a prefix", () => {
    expect(isActivePath("/projects-archive", "/projects")).toBe(false);
  });
});

describe("mainNav", () => {
  it("has the six pages from the site map, in order", () => {
    expect(mainNav.map((item) => item.href)).toEqual(["/", "/about", "/blog", "/programs", "/projects", "/contact"]);
  });
});
