import { describe, it, expect } from "vitest";
import { calculateOpportunityIntelligence, calculateGlobalIntelligence } from "../utils/careerIntelligence";

describe("calculateOpportunityIntelligence", () => {
  it("uses the backend score and missing skills as they are", () => {
    const r = calculateOpportunityIntelligence({ match_score: 82.4, missing_skills: ["Kafka"] });
    expect(r).toEqual({ composedMatchScore: 82, matchLabel: "Strong", missingSkills: ["Kafka"] });
  });
  it("keeps an unscored job unknown instead of inventing gaps", () => {
    const r = calculateOpportunityIntelligence({ title: "x" });
    expect(r).toEqual({ composedMatchScore: null, matchLabel: "Unknown", missingSkills: [] });
  });
});

describe("calculateGlobalIntelligence", () => {
  it("averages real scores and finds the most common missing skill", () => {
    const r = calculateGlobalIntelligence([
      { match_score: 80, missing_skills: ["Kafka", "Go"] },
      { match_score: 60, missing_skills: ["kafka", "Kafka"] },
      { missing_skills: ["Kafka"] },
    ]);
    expect(r.averageMatch).toBe(70);
    expect(r.totalTracked).toBe(3);
    expect(r.primaryGap).toBe("Kafka");
    expect(r.gapCount).toBe(3);
  });
  it("reports nothing for an empty feed", () => {
    expect(calculateGlobalIntelligence([])).toEqual({ averageMatch: null, totalTracked: 0, primaryGap: null, gapCount: 0 });
  });
});
