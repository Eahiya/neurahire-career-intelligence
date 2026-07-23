// src/services/opportunityService.js
import { saveOpportunity } from "../utils/apiClient";

/**
 * High-performance strict payload mapping layer for tracked opportunities.
 * Maps client matching coordinates cleanly to backend schemas and guarantees safe defaults.
 */
export const trackOpportunity = async (opportunity) => {
  const payload = {
    opportunity_id:
      opportunity.id
      || opportunity.opportunity_id
      || "",

    title:
      opportunity.title
      || "Unknown",

    company:
      opportunity.company
      || "Unknown",

    source:
      opportunity.source
      || "Internal",

    fit_score:
      opportunity.match_score
      ?? opportunity.fitCompatibility
      ?? 0,

    missing_skills:
      opportunity.missing_skills
      || [],

    apply_url:
      opportunity.apply_url
      || opportunity.job_url
      || "",

    job_description:
      opportunity.job_description
      || ""
  };

  console.log("TRACK PAYLOAD:", payload);

  // Send mapped payload object directly
  return await saveOpportunity(payload);
};
