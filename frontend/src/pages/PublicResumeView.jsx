import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import ResumeCanvas from '../components/resumeStudio/ResumeCanvas';

export default function PublicResumeView() {
  const { resumeId } = useParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [template, setTemplate] = useState('classic');
  const [design, setDesign] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    // In a real application, we would fetch from the backend using the resumeId.
    // For now, we simulate fetching by reading localStorage, since this is a local MVP.
    const timer = setTimeout(() => {
      try {
        const rawData = localStorage.getItem('neurahire_studio_v2_data');
        const rawTemplate = localStorage.getItem('rs_template');
        const rawDesign = localStorage.getItem('neurahire_studio_design');
        
        if (rawData) setData(JSON.parse(rawData));
        if (rawTemplate) setTemplate(rawTemplate);
        if (rawDesign) setDesign(JSON.parse(rawDesign));
        
        setLoading(false);
      } catch {
        setLoading(false);
      }
    }, 1000); // simulate network delay

    return () => clearTimeout(timer);
  }, [resumeId]);

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
        <Loader2 className="v3-spin" size={32} color="#6366f1" />
        <p style={{ marginTop: 16, color: '#666', fontFamily: 'Inter' }}>Loading Public Resume...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
        <p style={{ color: '#666', fontFamily: 'Inter' }}>Resume not found or is private.</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#e2e8f0', padding: '40px 0', display: 'flex', justifyContent: 'center' }}>
      <div 
        style={{ 
          transform: 'scale(0.95)', 
          transformOrigin: 'top center',
          pointerEvents: 'none' // Disable all editing interactions!
        }}
      >
        <ResumeCanvas 
          resumeData={data} 
          onUpdate={() => {}} // no-op since read-only
          canvasRef={canvasRef} 
          template={template} 
          design={design} 
        />
      </div>
      
      {/* Absolute floating banner to tell them it's powered by NeuraHire */}
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{
          position: 'fixed',
          bottom: 24,
          background: '#111',
          color: '#fff',
          padding: '12px 24px',
          borderRadius: '100px',
          fontFamily: 'Inter',
          fontSize: '14px',
          fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          zIndex: 1000
        }}
      >
        <span>Powered by</span>
        <span style={{ color: '#6366f1', fontWeight: 700 }}>NeuraHire</span>
      </motion.div>
    </div>
  );
}
