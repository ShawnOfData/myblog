import { describe, expect, it } from "vitest";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";

describe("Markdown Engineering Blog Pipeline", () => {
  it("loads all engineering posts with valid metadata and deep-link references", () => {
    const posts = getAllPosts();
    expect(posts.length).toBeGreaterThanOrEqual(3);

    const macroIds = new Set(mlTutorArchSpec.macroModules.map((m) => m.id));
    const subIds = new Set(
      mlTutorArchSpec.macroModules.flatMap((m) => m.subModules.map((s) => s.id))
    );
    const scenarioIds = new Set(mlTutorArchSpec.scenarios.map((s) => s.id));

    for (const post of posts) {
      expect(post.title.length).toBeGreaterThan(5);
      expect(post.summary.length).toBeGreaterThan(10);
      expect(post.tags.length).toBeGreaterThan(0);
      expect(post.readingMinutes).toBeGreaterThanOrEqual(2);

      if (post.relatedArchNode) {
        expect(
          macroIds.has(post.relatedArchNode) || subIds.has(post.relatedArchNode)
        ).toBe(true);
      }
      if (post.relatedScenario) {
        expect(scenarioIds.has(post.relatedScenario)).toBe(true);
      }

      const single = getPostBySlug(post.slug);
      expect(single?.title).toBe(post.title);
    }
  });
});
