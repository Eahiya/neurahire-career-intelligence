import { describe, it, expect } from "vitest";
import { latestSummary, nextStep } from "../utils/dashboardNextStep";

const run = (over = {}) => ({ ats_score: 70, final_score: 60, missing_skills: [], recommended_roles: [], created_at: "2026-12-05", resume_name: "cv.pdf", ...over });

describe("nextStep", () => {
  it("asks for a first upload when there is no history", () => {
    expect(nextStep([]).kind).toBe("first");
  });
  it("names missing skills first, three at most", () => {
    const s = nextStep([run({ missing_skills: ["Kubernetes", "Terraform", "Kafka", "Go"] })]);
    expect(s.kind).toBe("skills");
    expect(s.title).toBe("Show Kubernetes, Terraform, Kafka and 1 more, if you have them");
  });
  it("points to the report when ATS is weak and nothing is missing", () => {
    expect(nextStep([run({ ats_score: 60 })]).kind).toBe("ats");
  });
  it("suggests an interview for the top role when the resume is strong", () => {
    const s = nextStep([run({ ats_score: 82, recommended_roles: ["Backend Engineer"] })]);
    expect(s.title).toBe("Practise an interview for Backend Engineer");
  });
});

describe("latestSummary", () => {
  it("reports the change against the previous analysis", () => {
    const s = latestSummary([run({ ats_score: 73 }), run({ ats_score: 63 })]);
    expect(s).toMatchObject({ ats: 73, change: 10, name: "cv.pdf" });
  });
  it("has no change with a single analysis", () => {
    expect(latestSummary([run()]).change).toBeNull();
  });
});
