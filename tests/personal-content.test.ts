import { describe, expect, it } from "vitest";
import { growthStages } from "@/data/growth";
import { socialLinks } from "@/data/social";
import { playlist } from "@/data/music";

describe("Personal content data (growth path, social links, playlist)", () => {
  it("growth stages have unique ids and exactly one current stage at the end", () => {
    const ids = growthStages.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(growthStages.length).toBeGreaterThanOrEqual(4);
    const current = growthStages.filter((s) => s.status === "current");
    expect(current).toHaveLength(1);
    expect(growthStages[growthStages.length - 1].status).toBe("current");
    for (const s of growthStages) {
      expect(s.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(s.highlights.length).toBeGreaterThan(0);
    }
  });

  it("social links use https or mailto and include GitHub", () => {
    expect(socialLinks.some((l) => l.icon === "github")).toBe(true);
    for (const l of socialLinks) {
      expect(l.href.startsWith("https://") || l.href.startsWith("mailto:")).toBe(true);
    }
  });

  it("playlist is non-empty and file tracks are served from /music/", () => {
    expect(playlist.length).toBeGreaterThan(0);
    for (const t of playlist) {
      if (t.src) expect(t.src.startsWith("/music/")).toBe(true);
    }
  });
});
