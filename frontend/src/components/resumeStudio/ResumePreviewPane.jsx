import React, { useRef, useState } from 'react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import ResumeTemplateEngine from './ResumeTemplateEngine';
import RecruiterHeatmapOverlay from './RecruiterHeatmapOverlay';
import { Download, Layout, Eye } from 'lucide-react';
import { exportElementToPDF } from '../../utils/exportPDF';
import { toast } from 'react-hot-toast';

export default function ResumePreviewPane() {
  const { resumeData, activeTemplate } = useResumeStudio();
  const printRef = useRef(null);
  const [showHeatmap, setShowHeatmap] = useState(false);

  const handleExport = () => {
    if (!printRef.current) return;
    toast.success("Preparing PDF Export...");
    exportElementToPDF(printRef.current, `${resumeData.contact?.name || 'Resume'}_NeuraHire.pdf`);
  };

  return (
    <div className="rs-preview-pane">
      <div className="rs-preview-toolbar">
        <div className="rs-preview-meta">
          <Layout size={14}/>
          <span>Live Preview • {activeTemplate}</span>
        </div>
        <div className="rs-preview-actions" style={{ display: 'flex', gap: '12px' }}>
          <button className={`rs-btn rs-btn--ghost ${showHeatmap ? 'text-indigo-400' : ''}`} onClick={() => setShowHeatmap(!showHeatmap)}>
            <Eye size={14} /> Heatmap
          </button>
          <button className="rs-btn rs-btn--primary" onClick={handleExport}>
            <Download size={14} /> Export PDF
          </button>
        </div>
      </div>
      <div className="rs-preview-scroll">
        <div className="rs-paper-sheet relative" ref={printRef}>
          <ResumeTemplateEngine data={resumeData} template={activeTemplate} />
          <RecruiterHeatmapOverlay active={showHeatmap} />
        </div>
      </div>
    </div>
  );
}
