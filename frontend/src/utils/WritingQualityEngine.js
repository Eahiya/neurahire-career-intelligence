/**
 * WritingQualityEngine.js
 * 
 * Provides calm, passive background analysis of writing quality,
 * specifically targeted at professional resume bullets and summaries.
 */

const WEAK_VERBS = [
  { weak: 'helped with', strong: 'Collaborated on', message: 'Consider a stronger action verb for better leadership signaling.' },
  { weak: 'responsible for', strong: 'Spearheaded', message: 'A more direct action verb increases recruiter impact.' },
  { weak: 'worked on', strong: 'Engineered', message: 'Replace vague phrasing with a precise action verb.' },
  { weak: 'did', strong: 'Executed', message: 'Elevate professionalism with a stronger verb.' },
  { weak: 'made', strong: 'Architected', message: 'Elevate professionalism with a stronger verb.' },
];

export async function analyzeBullet(text) {
  return new Promise((resolve) => {
    // Fast simulated analysis
    setTimeout(() => {
      if (!text || text.trim().length === 0) {
        return resolve(null);
      }

      const lowerText = text.toLowerCase();
      let insight = null;

      // 1. Weak Verb Detection
      for (const rule of WEAK_VERBS) {
        if (lowerText.includes(rule.weak)) {
          // simple replacement logic for demo purposes
          const regex = new RegExp(rule.weak, 'i');
          const suggestedText = text.replace(regex, rule.strong);
          
          insight = {
            type: 'verb',
            title: 'Weak Phrasing Detected',
            message: rule.message,
            suggestion: suggestedText,
            trigger: rule.weak
          };
          break; // Return highest priority insight
        }
      }

      // 2. Readability/Density Check (if no verb issue found)
      if (!insight) {
        const words = text.split(' ').length;
        if (words > 28) {
          insight = {
            type: 'clarity',
            title: 'Recruiter Readability',
            message: 'This bullet is quite dense. Consider splitting it or increasing conciseness to improve scannability.',
            suggestion: null // Requires more advanced AI rewrite
          };
        }
      }

      resolve(insight);
    }, 400); // 400ms simulate background processing
  });
}
