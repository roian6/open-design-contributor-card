import { isValidElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { cardObjectKey, legacySvgCardObjectKey } from "../src/card";
import { CertificateCard } from "../src/cards/CertificateCard";
import { tierUpComment, welcomeSparkComment } from "../src/comments";
import type { CardModel } from "../src/types";

function renderedText(node: unknown): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(renderedText).join(" ");
  if (!isValidElement<{ children?: ReactNode }>(node)) return "";

  if (typeof node.type === "function") {
    const Component = node.type as (props: { children?: ReactNode }) => ReactNode;
    return renderedText(Component(node.props));
  }

  return renderedText(node.props.children);
}

const card: CardModel = {
  username: "alice",
  avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
  rank: 12,
  totalContributors: 199,
  topPercent: 6,
  points: 35,
  tierKey: "signal",
  tierName: "Giotto",
  streakWeeks: 0,
  prsMerged: 3,
  reviews: 4,
  issuesOpened: 2,
  commentedThreads: 1,
};

describe("card display", () => {
  it("stores cards as sandbox-style PNG assets", () => {
    expect(cardObjectKey("evt-1")).toBe("cards/evt-1.png");
    expect(legacySvgCardObjectKey("evt-1")).toBe("cards/evt-1.svg");
  });

  it("matches sandbox comment copy", () => {
    const tierUp = tierUpComment(card, "https://example.com/card.png", "https://public.example.com", "https://github.com/nexu-io/open-design", "evt-1");
    const welcome = welcomeSparkComment(card, "https://example.com/card.png", "https://public.example.com", "https://github.com/nexu-io/open-design", true, "evt-1");

    expect(tierUp).toContain("📊 Rank #12 among 100+ contributors");
    expect(welcome).toContain("🌱 Your first contribution adds energy to the project. Thanks for showing up and helping Open Design grow.");
  });

  it("labels commented issue and pull-request threads as threads", () => {
    const text = renderedText(CertificateCard({
      username: "alice",
      avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
      rank: 12,
      totalContributors: 199,
      topPercent: 6,
      points: 35,
      streakWeeks: 0,
      prsMerged: 3,
      reviews: 4,
      discussionsAnswered: 7,
      issuesAccepted: 2,
      baseImageDataUrl: "data:image/png;base64,",
      tierNameEn: "Giotto",
    }));

    expect(text).toContain("Threads");
    expect(text).not.toContain("Discussions");
  });
});
