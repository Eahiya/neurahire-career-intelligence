import { describe, it, expect } from "vitest";
import { profileFromAnalysis } from "../utils/roleProfile";

describe("profileFromAnalysis", () => {
  it("takes the role and skills from a flat or nested analysis", () => {
    const analysis = { detected_role: "Data Analyst", matched_skills: ["sql", ""], missing_skills: ["python"] };
    const expected = { detected_role: "Data Analyst", matched_skills: ["sql"], missing_skills: ["python"] };
    expect(profileFromAnalysis(analysis)).toEqual(expected);
    expect(profileFromAnalysis({ data: analysis })).toEqual(expected);
  });

  it("returns null when the analysis has nothing to tailor with", () => {
    expect(profileFromAnalysis(null)).toBeNull();
    expect(profileFromAnalysis({ matched_skills: [] })).toBeNull();
  });

  it("caps the skill lists at what the server accepts", () => {
    const many = Array.from({ length: 80 }, (_, i) => `skill${i}`);
    expect(profileFromAnalysis({ matched_skills: many }).matched_skills).toHaveLength(60);
  });
});
