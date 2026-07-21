import React, { useState } from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Search, Zap, Code2, Database, LayoutTemplate, Briefcase, TrendingUp, BarChart3, Presentation, Users, Shield, ChevronRight } from 'lucide-react';

const CATEGORIES = [
  { id: 'role', label: 'Role Based' },
  { id: 'company', label: 'Company Based' },
  { id: 'jd', label: 'JD Based' },
  { id: 'resume', label: 'Resume Toolkit' },
  { id: 'custom', label: 'Create Your Own' },
];

const ROLES = [
  { id: 'swe', title: 'Software Engineer', sub: 'Engineering', icon: <Code2 size={20} /> },
  { id: 'ba', title: 'Business Analyst', sub: 'Analytics', icon: <BarChart3 size={20} /> },
  { id: 'csr', title: 'Customer Service Rep', sub: 'Support', icon: <Users size={20} /> },
  { id: 'ds', title: 'Data Scientist', sub: 'Data & AI', icon: <Database size={20} /> },
  { id: 'sales', title: 'Sales Executive', sub: 'Sales', icon: <TrendingUp size={20} /> },
  { id: 'fa', title: 'Financial Analyst', sub: 'Finance', icon: <TrendingUp size={20} /> },
  { id: 'mm', title: 'Marketing Manager', sub: 'Marketing', icon: <Presentation size={20} /> },
  { id: 'da', title: 'Data Analyst', sub: 'Analytics', icon: <BarChart3 size={20} /> },
  { id: 'am', title: 'Account Manager', sub: 'Sales', icon: <Briefcase size={20} /> },
  { id: 'dms', title: 'Digital Marketing Spec.', sub: 'Marketing', icon: <Zap size={20} /> },
  { id: 'wd', title: 'Web Designer', sub: 'Design', icon: <LayoutTemplate size={20} /> },
  { id: 'pm', title: 'Project Manager', sub: 'Management', icon: <Briefcase size={20} /> },
  { id: 'fsd', title: 'Full Stack Developer', sub: 'Engineering', icon: <Code2 size={20} /> },
  { id: 'prodm', title: 'Product Manager', sub: 'Product', icon: <Briefcase size={20} /> },
  { id: 'csa', title: 'Cybersecurity Analyst', sub: 'Security', icon: <Shield size={20} /> },
];

const COMPANIES = [
  { id: 'google', title: 'Google', icon: <div style={{fontWeight: 800, color: '#4285F4', fontSize: '1.2rem'}}>G</div> },
  { id: 'amazon', title: 'Amazon', icon: <div style={{fontWeight: 800, color: '#FF9900', fontSize: '1.2rem'}}>A</div> },
  { id: 'meta', title: 'Meta', icon: <div style={{fontWeight: 800, color: '#0668E1', fontSize: '1.2rem'}}>M</div> },
  { id: 'apple', title: 'Apple', icon: <div style={{fontWeight: 800, color: '#A2AAAD', fontSize: '1.2rem'}}>A</div> },
  { id: 'microsoft', title: 'Microsoft', icon: <div style={{fontWeight: 800, color: '#00A4EF', fontSize: '1.2rem'}}>M</div> },
  { id: 'netflix', title: 'Netflix', icon: <div style={{fontWeight: 800, color: '#E50914', fontSize: '1.2rem'}}>N</div> },
];

export default function RoleSelectionStep({ onSelectRole }) {
  const [activeTab, setActiveTab] = useState('role');
  const [searchQuery, setSearchQuery] = useState('');
  
  // New States for functional tabs
  const [customRole, setCustomRole] = useState('');
  const [jdText, setJdText] = useState('');

  const filteredRoles = ROLES.filter(r => r.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="aii-step-container">
      {/* ── Category Tabs ── */}
      <div className="aii-category-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`aii-tab-btn ${activeTab === cat.id ? 'active' : ''}`}
            onClick={() => setActiveTab(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {activeTab === 'role' && (
        <>
          <div className="aii-hero-header">
            <div className="aii-hero-badge">⚡ 3000+ ROLES AVAILABLE</div>
            <h1 className="aii-hero-title">
              Role-Specific<br/>
              <span className="text-gradient">AI Mock Interviews</span>
            </h1>
            <p className="aii-hero-subtitle">
              Practice role-specific interviews with real-world questions.<br/>
              Improve domain knowledge, articulation, and communication with instant feedback report.
            </p>
          </div>

          <div className="aii-search-container">
            <Search className="aii-search-icon" size={20} />
            <input 
              type="text" 
              className="aii-search-input" 
              placeholder="Search for roles (e.g. Software Engineer, Data Analyst)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="aii-search-btn">SEARCH</button>
          </div>

          <div className="aii-roles-section">
            <div className="aii-roles-header">
              <Users size={22} className="aii-roles-header-icon" />
              <h3>Roles</h3>
            </div>
            
            <div className="aii-roles-grid">
              {filteredRoles.map((role, idx) => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03, duration: 0.3 }}
                  className="aii-role-card"
                  onClick={() => onSelectRole(role)}
                >
                  <div className="aii-role-icon">{role.icon}</div>
                  <div className="aii-role-body">
                    <span className="aii-role-title">{role.title}</span>
                    <span className="aii-role-meta">{role.sub}</span>
                  </div>
                  <ChevronRight className="aii-role-arrow" size={18} />
                </motion.div>
              ))}
              {filteredRoles.length === 0 && (
                <div className="aii-no-results">No roles found matching "{searchQuery}"</div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'company' && (
        <>
          <div className="aii-hero-header">
            <div className="aii-hero-badge">🏆 TOP TIER COMPANIES</div>
            <h1 className="aii-hero-title">
              Company-Specific<br/>
              <span className="text-gradient">AI Mock Interviews</span>
            </h1>
            <p className="aii-hero-subtitle">
              Prepare for rigorous interview loops at the world's top tech companies.<br/>
              Simulate their exact interview styles, leadership principles, and difficulty levels.
            </p>
          </div>
          <div className="aii-roles-section" style={{ marginTop: '3rem' }}>
            <div className="aii-roles-grid">
              {COMPANIES.map((comp, idx) => (
                <motion.div
                  key={comp.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03, duration: 0.3 }}
                  className="aii-role-card"
                  onClick={() => onSelectRole({ id: comp.id, title: `${comp.title} Interview` })}
                >
                  <div className="aii-role-icon">{comp.icon}</div>
                  <span className="aii-role-title">{comp.title}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'jd' && (
        <>
          <div className="aii-hero-header">
            <div className="aii-hero-badge">📄 HYPER-TARGETED</div>
            <h1 className="aii-hero-title">
              Job Description<br/>
              <span className="text-gradient">AI Mock Interviews</span>
            </h1>
            <p className="aii-hero-subtitle">
              Paste the exact Job Description you are applying for.<br/>
              The AI Recruiter will tailor every question strictly to the skills and requirements listed.
            </p>
          </div>
          <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <textarea 
              style={{ width: '100%', height: '200px', padding: '1rem', background: '#1e1e2d', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc', fontSize: '1rem', resize: 'none', marginBottom: '1.5rem', outline: 'none' }}
              placeholder="Paste Job Description here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />
            <button 
              className="aii-search-btn"
              style={{ padding: '1rem 3rem', fontSize: '1rem' }}
              onClick={() => {
                if (!jdText.trim()) return;
                onSelectRole({ id: 'jd', title: 'Targeted JD Interview', jdContext: jdText });
              }}
            >
              START TARGETED INTERVIEW
            </button>
          </div>
        </>
      )}

      {activeTab === 'resume' && (
        <>
          <div className="aii-hero-header">
            <div className="aii-hero-badge">💼 RESUME DEEP-DIVE</div>
            <h1 className="aii-hero-title">
              Resume Toolkit<br/>
              <span className="text-gradient">AI Mock Interviews</span>
            </h1>
            <p className="aii-hero-subtitle">
              Focus entirely on defending your resume.<br/>
              The AI will parse your experience and grill you exclusively on your past projects and skills.
            </p>
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button 
              className="aii-search-btn"
              style={{ padding: '1rem 3rem', fontSize: '1rem' }}
              onClick={() => onSelectRole({ id: 'resume', title: 'Resume Review Interview' })}
            >
              PROCEED TO RESUME UPLOAD
            </button>
          </div>
        </>
      )}

      {activeTab === 'custom' && (
        <>
          <div className="aii-hero-header">
            <div className="aii-hero-badge">✨ UNLIMITED POSSIBILITIES</div>
            <h1 className="aii-hero-title">
              Create Your Own<br/>
              <span className="text-gradient">AI Mock Interviews</span>
            </h1>
            <p className="aii-hero-subtitle">
              Can't find your exact niche role? Type it manually.<br/>
              Whether it's "Senior Rust Blockchain Developer" or "Director of Space Logistics", the AI will adapt.
            </p>
          </div>
          <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', display: 'flex', gap: '1rem' }}>
            <input 
              type="text" 
              style={{ flex: 1, padding: '1rem', background: '#1e1e2d', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc', fontSize: '1rem', outline: 'none' }}
              placeholder="e.g. Lead VR Interactions Engineer"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
            />
            <button 
              className="aii-search-btn"
              style={{ padding: '0 2rem' }}
              onClick={() => {
                if (!customRole.trim()) return;
                onSelectRole({ id: 'custom', title: customRole });
              }}
            >
              START
            </button>
          </div>
        </>
      )}
      {/* ── How it Works Section ── */}
      <div className="aii-how-it-works">
        <div className="aii-hiw-header">
          <h2>How it <span className="text-gradient">Works</span></h2>
          <p>From picking your role to getting your report, your AI interview is ready in under a minute.</p>
        </div>

        <div className="aii-hiw-timeline">
          <div className="aii-hiw-line"></div>
          
          {/* Step 1 */}
          <div className="aii-hiw-step">
            <div className="aii-hiw-content left">
              <div className="aii-hiw-step-label">STEP 01</div>
              <h3>Choose your Role</h3>
              <p>Search from 3000+ roles or browse by category. Pick the exact role you are preparing for, from software engineer to sales executive.</p>
              <div className="aii-hiw-badge">3000+ Roles Available</div>
            </div>
            <div className="aii-hiw-marker">1</div>
            <div className="aii-hiw-image right">
              <div className="aii-mock-img step1">
                <img src="/hiw/step1.png" alt="Role Selection UI" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'relative', zIndex: 1 }} />
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="aii-hiw-step reverse">
            <div className="aii-hiw-content right">
              <div className="aii-hiw-step-label">STEP 02</div>
              <h3>Set Round & Difficulty</h3>
              <p>Choose the type of interview round: warm up, role related, or behavioral. Then pick your interviewer and set your difficulty level to match where you are in your prep.</p>
              <div className="aii-hiw-badge">4 round types</div>
            </div>
            <div className="aii-hiw-marker">2</div>
            <div className="aii-hiw-image left">
              <div className="aii-mock-img step2">
                <img src="/hiw/step2.png" alt="Configuration Settings UI" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'relative', zIndex: 1 }} />
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="aii-hiw-step">
            <div className="aii-hiw-content left">
              <div className="aii-hiw-step-label">STEP 03</div>
              <h3>Practice with AI</h3>
              <p>Face a realistic AI interview in a live video session. It asks real questions, listens carefully, and adapts follow-ups based on your answers.</p>
              <div className="aii-hiw-badge">AI Video Interview</div>
            </div>
            <div className="aii-hiw-marker">3</div>
            <div className="aii-hiw-image right">
              <div className="aii-mock-img step3">
                <img src="/hiw/step3.png" alt="Video Interview UI" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'relative', zIndex: 1 }} />
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="aii-hiw-step reverse">
            <div className="aii-hiw-content right">
              <div className="aii-hiw-step-label">STEP 04</div>
              <h3>Get Instant Feedback</h3>
              <p>Receive a detailed report immediately after your session. The report evaluates your confidence, structure, and relevance, and gives you actionable tips.</p>
              <div className="aii-hiw-badge">Detailed Report</div>
            </div>
            <div className="aii-hiw-marker">4</div>
            <div className="aii-hiw-image left">
              <div className="aii-mock-img step4">
                <img src="/hiw/step4.png" alt="Feedback Report UI" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'relative', zIndex: 1 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
