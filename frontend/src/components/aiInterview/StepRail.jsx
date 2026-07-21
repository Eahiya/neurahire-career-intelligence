import React from 'react';
import { Briefcase, Sliders, Camera, MessageSquare, BarChart3, Check } from 'lucide-react';

// Persistent progress rail shown across every step of the interview flow.
// `current` is 1-based (1 = Role, 2 = Setup, 3 = Check, 4 = Live, 5 = Report).
const STEPS = [
  { n: 1, label: 'Role', icon: Briefcase },
  { n: 2, label: 'Setup', icon: Sliders },
  { n: 3, label: 'Check', icon: Camera },
  { n: 4, label: 'Live', icon: MessageSquare },
  { n: 5, label: 'Report', icon: BarChart3 },
];

export default function StepRail({ current = 1 }) {
  return (
    <nav className="aii-rail" aria-label="Interview progress">
      {STEPS.map((step, idx) => {
        const state = step.n < current ? 'done' : step.n === current ? 'active' : 'upcoming';
        const Icon = step.icon;
        return (
          <React.Fragment key={step.n}>
            <div className={`aii-rail-node ${state}`}>
              <div className="aii-rail-dot" aria-hidden="true">
                {state === 'done' ? <Check size={16} /> : <Icon size={16} />}
              </div>
              <span className="aii-rail-label">{step.label}</span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`aii-rail-line ${step.n < current ? 'filled' : ''}`} aria-hidden="true" />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
