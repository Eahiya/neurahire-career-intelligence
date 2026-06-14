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
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 50,
            overflow: 'hidden',
            pointerEvents: 'none',
            borderRadius: '2px', // matches A4
          }}
        >
          {/* Simulated eye-tracking hotspots based on F-pattern */}
          
          {/* Hot spot: Name and Contact (F-pattern top bar) */}
          <div style={{ position: 'absolute', top: '4%', left: '50%', transform: 'translateX(-50%)', width: '60%', height: '80px', background: 'radial-gradient(ellipse, rgba(239, 68, 68, 0.4) 0%, rgba(239, 68, 68, 0) 70%)', filter: 'blur(10px)' }} />
          
          {/* Hot spot: Summary / First lines (F-pattern upper stem) */}
          <div style={{ position: 'absolute', top: '15%', left: '10%', width: '70%', height: '120px', background: 'radial-gradient(ellipse, rgba(249, 115, 22, 0.35) 0%, rgba(249, 115, 22, 0) 70%)', filter: 'blur(15px)' }} />
          
          {/* Hot spot: Most recent job title & first two bullets (F-pattern middle stem) */}
          <div style={{ position: 'absolute', top: '30%', left: '8%', width: '50%', height: '180px', background: 'radial-gradient(ellipse, rgba(234, 179, 8, 0.3) 0%, rgba(234, 179, 8, 0) 70%)', filter: 'blur(20px)' }} />

          {/* Cold spot: Dense block of bullets deep down (Scan fatigue) */}
          <div style={{ position: 'absolute', top: '65%', left: '10%', width: '80%', height: '300px', background: 'radial-gradient(ellipse, rgba(56, 189, 248, 0.15) 0%, rgba(56, 189, 248, 0) 70%)', filter: 'blur(30px)' }} />
          
          <div style={{
            position: 'absolute', bottom: '20px', right: '-250px', width: '220px', background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', color: '#fff', fontSize: '0.75rem', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)'
          }} className="heatmap-legend">
            <strong style={{ display: 'block', marginBottom: '6px', color: '#f87171' }}>Recruiter Scan Simulation Active</strong>
            <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.4 }}>Red/Orange areas capture 80% of visual attention in the first 6 seconds (F-pattern). Blue areas indicate high scan-fatigue where recruiters likely skip.</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
