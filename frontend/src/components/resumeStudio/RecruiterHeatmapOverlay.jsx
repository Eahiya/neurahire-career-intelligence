import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RecruiterHeatmapOverlay({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div 
          className="rs-heatmap-layer pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Simulated eye-tracking hotspots */}
          <div className="hm-hotspot" style={{ top: '5%', left: '50%', width: '80%', height: '150px' }} />
          <div className="hm-hotspot" style={{ top: '25%', left: '30%', width: '40%', height: '100px', opacity: 0.6 }} />
          <div className="hm-coldspot" style={{ top: '70%', left: '50%', width: '90%', height: '300px' }} />
          
          <div className="heatmap-legend">
            <strong>Recruiter Scan Simulation Active</strong>
            <p>Red areas capture 80% of visual attention within the first 6 seconds. Blue areas indicate high scan-fatigue (likely skipped).</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
