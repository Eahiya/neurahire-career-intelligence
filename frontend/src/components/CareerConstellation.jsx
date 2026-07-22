import React, { useEffect, useRef, useState, useCallback } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { motion } from 'framer-motion';
import { Shield, Zap, Target } from 'lucide-react';
import { fetchConstellationData } from '../services/careerProgressionAiService';

export default function CareerConstellation() {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConstellationData().then(res => {
      if (res) {
        setData(res);
      } else {
        // Fallback
        setData({
          nodes: [
            { id: 'You', group: 1, val: 20, color: '#6366f1' },
            { id: 'React', group: 2, val: 10, color: '#10b981' },
            { id: 'Node.js', group: 2, val: 10, color: '#10b981' },
            { id: 'Senior Engineer', group: 3, val: 25, color: '#f59e0b' },
            { id: 'Docker', group: 4, val: 8, color: '#ef4444' },
            { id: 'AWS', group: 4, val: 8, color: '#ef4444' }
          ],
          links: [
            { source: 'You', target: 'React' },
            { source: 'You', target: 'Node.js' },
            { source: 'React', target: 'Senior Engineer' },
            { source: 'Node.js', target: 'Senior Engineer' },
            { source: 'Docker', target: 'Senior Engineer' },
            { source: 'AWS', target: 'Senior Engineer' }
          ]
        });
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const paintNode = useCallback((node, ctx, globalScale) => {
    const label = node.id;
    const fontSize = 12 / globalScale;
    ctx.font = `600 ${fontSize}px Inter, sans-serif`;
    
    // Draw Node
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.val / 2, 0, 2 * Math.PI, false);
    ctx.fillStyle = node.color;
    ctx.fill();
    
    // Node Glow
    ctx.shadowColor = node.color;
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0; // reset

    // Draw Label
    const textWidth = ctx.measureText(label).width;
    const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); 

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y + node.val / 2 + 2, bckgDimensions[0], bckgDimensions[1]);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, node.x, node.y + node.val / 2 + 2 + bckgDimensions[1] / 2);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="career-constellation-container"
      ref={containerRef}
      style={{
        width: '100%',
        height: '500px',
        background: 'radial-gradient(circle at center, #1e1e24 0%, #08090a 100%)',
        borderRadius: '16px',
        border: '1px solid rgba(99, 102, 241, 0.2)',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10, display: 'flex', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(16,185,129,0.3)' }}><Zap size={12} /> Mastered</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#f59e0b', background: 'rgba(245,158,11,0.1)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(245,158,11,0.3)' }}><Target size={12} /> Target Role</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(239,68,68,0.3)' }}><Shield size={12} /> Missing</div>
      </div>
      
      {loading ? (
        <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="ds-spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : (
        <ForceGraph2D
          width={dimensions.width}
          height={dimensions.height}
          graphData={data}
          nodeCanvasObject={paintNode}
          linkColor={() => 'rgba(99, 102, 241, 0.3)'}
          linkWidth={1.5}
          d3VelocityDecay={0.3}
        />
      )}
    </motion.div>
  );
}
