import { motion as Motion } from "framer-motion";
import SmartScoreDashboard from "./SmartScoreDashboard";
import SmartMatchCard from "./SmartMatchCard";
import TargetRoleOptimizer from "./TargetRoleOptimizer";
import ResultCard from "./ResultCard";
import CoverLetterCard from "./CoverLetterCard";

/** The panels shown under the upload form once an analysis has finished. */
export default function AnalysisResults({ result, onReset }) {
  return (
    <>
      <Motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <SmartScoreDashboard analysis={result.data || result} />
        <SmartMatchCard analysisId={(result.data || result)?.analysis_id || result?.analysis_id} />
      </Motion.div>
      <Motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
        <TargetRoleOptimizer data={result} />
      </Motion.div>
      <Motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
        <ResultCard data={result} onReset={onReset} />
      </Motion.div>
      <Motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
        <CoverLetterCard
          resumeText={JSON.stringify(result.data || result)}
          defaultRole={(result.data?.recommended_roles || result?.recommended_roles || [])[0] || ""}
        />
      </Motion.div>
    </>
  );
}
