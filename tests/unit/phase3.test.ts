import { describe, expect, it } from "vitest";
import { buildHref } from "@/components/ui/Pagination";
import { firstParam, formatMonthRange, parsePage } from "@/lib/format";
import { imageSource } from "@/lib/media";
import { limit } from "@/lib/ratelimit";
import { contactSchema, isContactSubject } from "@/lib/validation/contact";
import { newsletterSchema } from "@/lib/validation/newsletter";
import type { Media } from "@/payload-types";

describe("formatMonthRange", () => {
  it("formats a completed range", () => {
    expect(formatMonthRange("2014-05-01T00:00:00Z", "2017-02-01T00:00:00Z")).toBe("May 2014 – Feb 2017");
  });
  it("uses Present for ongoing projects", () => {
    expect(formatMonthRange("2025-03-01T00:00:00Z", null)).toBe("Mar 2025 – Present");
  });
});

describe("query helpers", () => {
  it("parses page numbers defensively", () => {
    expect(parsePage("3")).toBe(3);
    expect(parsePage(["2", "9"])).toBe(2);
    expect(parsePage("-1")).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage(undefined)).toBe(1);
  });
  it("trims empty params away", () => {
    expect(firstParam("  ")).toBeUndefined();
    expect(firstParam(" health ")).toBe("health");
  });
  it("builds hrefs without empty values or page 1", () => {
    expect(buildHref("/projects", { status: "ongoing", area: "", page: 1 })).toBe("/projects?status=ongoing");
    expect(buildHref("/blog", { category: "news", page: 2 })).toBe("/blog?category=news&page=2");
    expect(buildHref("/blog", {})).toBe("/blog");
  });
});

describe("imageSource", () => {
  const media = {
    id: 1,
    alt: "Volunteers at work",
    url: "http://localhost:3000/api/media/file/a.png",
    width: 1200,
    height: 800,
    sizes: { card: { url: "http://localhost:3000/api/media/file/a-768x512.png", width: 768, height: 512 } },
    updatedAt: "",
    createdAt: "",
  } as Media;

  it("strips the origin from Payload URLs so next/image treats them as local", () => {
    expect(imageSource(media)?.src).toBe("/api/media/file/a.png");
  });
  it("prefers the requested size when it exists", () => {
    expect(imageSource(media, "card")).toMatchObject({ src: "/api/media/file/a-768x512.png", width: 768 });
    expect(imageSource(media, "hero")?.src).toBe("/api/media/file/a.png");
  });
  it("returns null for unpopulated relationships", () => {
    expect(imageSource(5)).toBeNull();
    expect(imageSource(null)).toBeNull();
  });
});

describe("rate limiter", () => {
  it("allows max requests per window, then blocks until the window resets", () => {
    const key = `test:${Math.random()}`;
    const t = 1_000_000;
    for (let i = 0; i < 5; i++) expect(limit(key, 5, 60_000, t).ok).toBe(true);
    const blocked = limit(key, 5, 60_000, t + 1000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(59);
    expect(limit(key, 5, 60_000, t + 60_001).ok).toBe(true);
  });
});

describe("contact validation", () => {
  const valid = { name: "Ada Obi", email: "ada@example.org", subject: "volunteer", message: "I would like to help." };
  it("accepts a valid message", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects bad email, unknown subject and short message", () => {
    const result = contactSchema.safeParse({ ...valid, email: "nope", subject: "spam", message: "hi" });
    expect(result.success).toBe(false);
    expect(Object.keys(result.error?.flatten().fieldErrors ?? {})).toEqual(["email", "subject", "message"]);
  });
  it("recognises subjects from the query string", () => {
    expect(isContactSubject("partnership")).toBe(true);
    expect(isContactSubject("other")).toBe(false);
    expect(isContactSubject(undefined)).toBe(false);
  });
});

describe("newsletter validation", () => {
  it("normalises the email address", () => {
    expect(newsletterSchema.parse({ email: " Reader@Example.ORG " }).email).toBe("reader@example.org");
  });
});
