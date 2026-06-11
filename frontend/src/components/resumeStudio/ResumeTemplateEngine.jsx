import React from 'react';
import { Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

function TemplateClassic({ data }) {
  const c = data.contact || {};
  return (
    <div className="template-classic">
      <header className="tc-header">
        <h1>{c.name || 'Your Name'}</h1>
        <div className="tc-contact">
          {c.email && <span><Mail size={11}/> {c.email}</span>}
          {c.phone && <span><Phone size={11}/> {c.phone}</span>}
          {c.location && <span><MapPin size={11}/> {c.location}</span>}
          {c.linkedin && <span><Linkedin size={11}/> {c.linkedin}</span>}
          {c.website && <span><Globe size={11}/> {c.website}</span>}
        </div>
      </header>

      {data.summary && (
        <section className="tc-section">
          <h2>Professional Summary</h2>
          <p>{data.summary}</p>
        </section>
      )}

      {data.experience?.length > 0 && data.experience[0].company && (
        <section className="tc-section">
          <h2>Experience</h2>
          {data.experience.map(e => (
            <div key={e.id} className="tc-item">
              <div className="tc-item-header">
                <h3>{e.title} <span>at {e.company}</span></h3>
                <span className="tc-meta">{e.duration} | {e.location}</span>
              </div>
              <ul>
                {e.bullets.filter(Boolean).map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.education?.length > 0 && data.education[0].institution && (
        <section className="tc-section">
          <h2>Education</h2>
          {data.education.map(e => (
            <div key={e.id} className="tc-item">
              <div className="tc-item-header">
                <h3>{e.degree} <span>at {e.institution}</span></h3>
                <span className="tc-meta">{e.year} | {e.gpa}</span>
              </div>
            </div>
          ))}
        </section>
      )}

      {data.skills?.length > 0 && (
        <section className="tc-section">
          <h2>Skills</h2>
          <p className="tc-skills">{data.skills.filter(Boolean).join(' • ')}</p>
        </section>
      )}
    </div>
  );
}

function TemplateMinimal({ data }) {
  const c = data.contact || {};
  return (
    <div className="template-minimal">
      <header className="tm-header">
        <h1>{c.name || 'Your Name'}</h1>
        <p className="tm-contact">
          {[c.email, c.phone, c.location, c.linkedin, c.website].filter(Boolean).join('  |  ')}
        </p>
      </header>
      
      {data.summary && (
        <section className="tm-section">
          <p>{data.summary}</p>
        </section>
      )}

      {data.experience?.length > 0 && data.experience[0].company && (
        <section className="tm-section">
          <h2>EXPERIENCE</h2>
          <div className="tm-divider" />
          {data.experience.map(e => (
            <div key={e.id} className="tm-item">
              <div className="tm-item-header">
                <strong>{e.company}</strong> — <em>{e.title}</em>
                <span>{e.duration}</span>
              </div>
              <ul>
                {e.bullets.filter(Boolean).map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.skills?.length > 0 && (
        <section className="tm-section">
          <h2>SKILLS</h2>
          <div className="tm-divider" />
          <p>{data.skills.filter(Boolean).join(', ')}</p>
        </section>
      )}
    </div>
  );
}

export default function ResumeTemplateEngine({ data, template = 'classic' }) {
  if (template === 'minimal') return <TemplateMinimal data={data} />;
  return <TemplateClassic data={data} />;
}
