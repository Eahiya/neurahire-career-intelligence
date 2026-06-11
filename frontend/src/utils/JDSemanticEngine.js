/**
 * JDSemanticEngine.js
 * 
 * Simulated sophisticated AI logic for parsing a Job Description
 * and generating tailored proposals without hallucinating.
 */

// Simulated keyword taxonomy mapping
const SKILL_MAP = {
  'frontend': ['react', 'vue', 'javascript', 'typescript', 'css', 'html', 'ui', 'ux'],
  'backend': ['node', 'python', 'java', 'go', 'api', 'database', 'sql', 'nosql', 'microservices'],
  'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'devops', 'deployment'],
  'data': ['machine learning', 'ai', 'data science', 'analytics', 'pandas', 'tensorflow', 'pytorch'],
  'product': ['agile', 'scrum', 'jira', 'roadmap', 'stakeholder', 'strategy']
};

/**
 * 1. Parse raw JD text to extract core signals.
 */
export async function analyzeJobDescription(jdText) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerText = jdText.toLowerCase();
      
      const detectedCategories = [];
      const extractedKeywords = [];

      Object.entries(SKILL_MAP).forEach(([category, keywords]) => {
        let matchCount = 0;
        keywords.forEach(kw => {
          if (lowerText.includes(kw)) {
            matchCount++;
            extractedKeywords.push(kw);
          }
        });
        if (matchCount > 0) {
          detectedCategories.push({ category, count: matchCount });
        }
      });

      detectedCategories.sort((a, b) => b.count - a.count);
      const primaryFocus = detectedCategories[0]?.category || 'general';

      let seniority = 'Mid-Level';
      if (lowerText.includes('senior') || lowerText.includes('lead') || lowerText.includes('principal') || lowerText.includes('staff')) seniority = 'Senior';
      if (lowerText.includes('junior') || lowerText.includes('entry') || lowerText.includes('intern')) seniority = 'Junior';

      resolve({
        primaryFocus,
        seniority,
        detectedKeywords: Array.from(new Set(extractedKeywords)),
        estimatedPriorities: [
          `Focuses heavily on ${primaryFocus} technologies`,
          `Expects ${seniority} level experience`,
          `Mentions ${extractedKeywords.slice(0, 3).join(', ')} frequently`
        ]
      });
    }, 1200); // Simulate network latency
  });
}

/**
 * 2. Generate strategic tailoring proposals based on JD analysis and current resume.
 */
export async function generateTailoringProposals(jdAnalysis, resumeData) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const proposals = [];
      const currentSkills = resumeData.skills || [];
      const currentSummary = resumeData.summary || '';

      // --- Proposal 1: Skill Reordering ---
      const overlappingSkills = currentSkills.filter(s => 
        jdAnalysis.detectedKeywords.some(kw => s.toLowerCase().includes(kw))
      );
      const otherSkills = currentSkills.filter(s => !overlappingSkills.includes(s));
      
      if (overlappingSkills.length > 0 && currentSkills.length > 0) {
        proposals.push({
          id: 'skill-reorder',
          type: 'skills',
          title: 'Prioritize JD-Matched Skills',
          reason: `Moved ${overlappingSkills.length} highly relevant skills to the front for immediate recruiter visibility.`,
          before: currentSkills,
          after: [...overlappingSkills, ...otherSkills],
          applyTo: 'skills'
        });
      }

      // --- Proposal 2: Strategic Summary Rewrite ---
      if (currentSummary.length > 0) {
        const enhancedSummary = `${currentSummary.trim()} Proven track record of delivering high-impact results in ${jdAnalysis.primaryFocus}-centric environments, leveraging ${jdAnalysis.detectedKeywords.slice(0, 2).join(' and ')} to scale systems and drive business value.`;
        
        proposals.push({
          id: 'summary-rewrite',
          type: 'summary',
          title: 'Align Summary with Core Focus',
          reason: `Injected signals of ${jdAnalysis.primaryFocus} and ${jdAnalysis.seniority}-level positioning to perfectly match the role's tone.`,
          before: currentSummary,
          after: enhancedSummary,
          applyTo: 'summary'
        });
      }

      // --- Proposal 3: Gap Analysis (Missing Signals) ---
      const missingKeywords = jdAnalysis.detectedKeywords.filter(kw => 
        !currentSkills.some(s => s.toLowerCase().includes(kw)) &&
        !JSON.stringify(resumeData.experience || []).toLowerCase().includes(kw)
      );

      let gapAnalysis = null;
      if (missingKeywords.length > 0) {
        gapAnalysis = {
          title: 'Semantic Gaps Detected',
          warnings: [
            `The JD strongly requests ${missingKeywords[0]}, but it is absent from your resume.`,
            `Consider adding evidence of ${jdAnalysis.primaryFocus} architecture if applicable.`
          ],
          missingSkills: missingKeywords.slice(0, 5)
        };
      }

      resolve({ proposals, gapAnalysis });
    }, 1800); // Simulate heavy AI processing
  });
}
