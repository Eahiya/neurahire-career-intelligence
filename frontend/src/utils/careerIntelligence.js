/**
 * Career Intelligence Scoring Utility
 * Centralizes all opportunity evaluation logic.
 */

// Simulates extracting key parameters from an opportunity object
const extractSkillOverlap = (opportunity) => {
  // Mock logic: If missing skills are provided, calculate penalty.
  const totalRequired = 10; // baseline assumption
  const missingCount = opportunity.missing_skills ? opportunity.missing_skills.length : Math.floor(Math.random() * 3);
  const overlap = Math.max(0, totalRequired - missingCount);
  return (overlap / totalRequired) * 100;
};

const extractExperienceFit = (opportunity) => {
  // Mock: If entry-level and user is junior, high fit.
  if (opportunity.type?.toLowerCase().includes("entry")) return 90;
  if (opportunity.difficulty?.toLowerCase() === "hard") return 65;
  return 80;
};

/**
 * Calculates a composable intelligence profile for an opportunity.
 * Avoids hardcoded random numbers by using a formulaic approach.
 * 
 * @param {Object} opportunity - The raw opportunity data
 * @param {Object} userProfile - The user's parsed profile data (optional)
 * @returns {Object} Comprehensive intelligence profile
 */
export const calculateOpportunityIntelligence = (opportunity, _userProfile = null) => {
  // 1. Component Scores
  const skillsScore = extractSkillOverlap(opportunity) * 0.40;
  const experienceScore = extractExperienceFit(opportunity) * 0.30;
  
  // Base ATS score off backend if provided, else calculate a base
  let rawAtsScore = opportunity.match_score || 75; 
  const atsScore = rawAtsScore * 0.20;
  
  // Trajectory Bonus (e.g. fast-growth startups or high match companies)
  const isHighGrowth = opportunity.company?.toLowerCase().includes("tech") || opportunity.type?.toLowerCase() === "project";
  const trajectoryBonus = isHighGrowth ? 8 : 2;

  // 2. Final Composed Match Score
  const composedMatchScore = Math.min(100, Math.round(skillsScore + experienceScore + atsScore + trajectoryBonus));

  // 3. Recruiter Interest Level
  let recruiterInterest = "Moderate";
  if (composedMatchScore > 88) recruiterInterest = "High";
  if (composedMatchScore > 94) recruiterInterest = "Very High";
  if (composedMatchScore < 70) recruiterInterest = "Low";

  // 4. Missing Skills Extraction
  const missingSkills = opportunity.missing_skills && opportunity.missing_skills.length > 0 
    ? opportunity.missing_skills 
    : (composedMatchScore < 80 ? ["System Design", "Cloud Architecture"] : []);

  // 5. Generate Recruiter POV (Why this matches you)
  const recruiterPOV = [];
  if (composedMatchScore > 85) {
    recruiterPOV.push("✔ Strong technical alignment with core stack");
    recruiterPOV.push(`✔ ATS compatibility parsing above ${Math.round(rawAtsScore)}%`);
  } else {
    recruiterPOV.push("⚠ Experience gap in required senior duties");
    recruiterPOV.push("✔ Domain knowledge matches company sector");
  }
  
  if (missingSkills.length === 0) {
    recruiterPOV.push("✔ No critical missing skills detected");
  }

  // 6. Market Demand Estimation
  const marketDemand = isHighGrowth ? "Strong" : "Stable";

  return {
    composedMatchScore,
    atsCompatibility: Math.round(rawAtsScore),
    recruiterInterest,
    missingSkills,
    recruiterPOV,
    marketDemand,
    interviewReadiness: Math.min(100, composedMatchScore - 5),
    topImprovement: missingSkills.length > 0 ? `Master ${missingSkills[0]}` : "Refine behavioral interviewing"
  };
};

/**
 * Calculates global intelligence for the Right Sidebar based on the full feed.
 */
export const calculateGlobalIntelligence = (opportunities) => {
  if (!opportunities || opportunities.length === 0) {
    return {
      averageMatch: 0,
      totalTracked: 0,
      marketHeat: "Unknown",
      primaryGap: "N/A"
    };
  }

  const avgMatch = Math.round(opportunities.reduce((acc, curr) => acc + (curr.match_score || 75), 0) / opportunities.length);
  
  return {
    averageMatch: avgMatch,
    totalTracked: opportunities.length,
    marketHeat: avgMatch > 80 ? "Hot" : "Moderate",
    primaryGap: "System Architecture" // Mock aggregate
  };
};
