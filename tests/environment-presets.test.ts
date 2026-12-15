import { describe, expect, it } from "vitest";
import {
  ENVIRONMENT_PRESET_ORDER,
  ENVIRONMENT_PRESETS,
  QUALITY_CONFIGS,
  detectDefaultQualityTier,
} from "@/engine/archipelago/environmentPresets";

describe("environmentPresets & quality tiers", () => {
  it("defines 4 complete lighting presets (dawn/day/sunset/night) with valid hex colors", () => {
    expect(ENVIRONMENT_PRESET_ORDER).toEqual(["dawn", "day", "sunset", "night"]);
    for (const id of ENVIRONMENT_PRESET_ORDER) {
      const p = ENVIRONMENT_PRESETS[id];
      expect(p.background).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.fogColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.waterColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.directionalColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.lightformers).toHaveLength(3);
      expect(p.fogFar).toBeGreaterThan(p.fogNear);
    }
    expect(ENVIRONMENT_PRESETS.night.isDarkScene).toBe(true);
    expect(ENVIRONMENT_PRESETS.day.isDarkScene).toBe(false);
    expect(ENVIRONMENT_PRESETS.night.emissiveBoost).toBeGreaterThan(
      ENVIRONMENT_PRESETS.day.emissiveBoost
    );
  });

  it("enforces monotonic resource reduction from high -> medium -> low", () => {
    const h = QUALITY_CONFIGS.high;
    const m = QUALITY_CONFIGS.medium;
    const l = QUALITY_CONFIGS.low;

    expect(h.treeDensity).toBeGreaterThan(m.treeDensity);
    expect(m.treeDensity).toBeGreaterThan(l.treeDensity);
    expect(h.shadowMapSize).toBeGreaterThan(m.shadowMapSize);
    expect(m.shadowMapSize).toBeGreaterThan(l.shadowMapSize);
    expect(l.shadows).toBe(false);
    expect(l.envResolution).toBe(0);
  });

  it("detects appropriate default quality tier for desktop, mobile, and reduced motion", () => {
    expect(
      detectDefaultQualityTier({ width: 1440, cores: 8, reducedMotion: false })
    ).toBe("high");
    expect(
      detectDefaultQualityTier({ width: 900, cores: 8, reducedMotion: false })
    ).toBe("medium");
    expect(
      detectDefaultQualityTier({ width: 1440, cores: 8, reducedMotion: true })
    ).toBe("medium");
    expect(
      detectDefaultQualityTier({ width: 390, cores: 4, reducedMotion: false })
    ).toBe("low");
  });
});
