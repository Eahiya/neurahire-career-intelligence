import React from 'react';
import { PieChart, Trash2, Plus, GripVertical } from 'lucide-react';
import { Reorder } from 'framer-motion';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#0ea5e9'];

// Generate SVG arcs for the pie chart
function PieSvg({ data }) {
  let total = data.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
  if (total === 0) total = 1;

  let cumulativePercent = 0;

  function getCoordinatesForPercent(percent) {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  }

  return (
    <svg viewBox="-1 -1 2 2" style={{ transform: 'rotate(-90deg)', width: '120px', height: '120px', overflow: 'visible' }}>
      {data.map((slice, i) => {
        const val = Number(slice.value) || 0;
        const percent = val / total;
        
        // If it's a full circle
        if (percent === 1) {
          return <circle key={i} r="1" cx="0" cy="0" fill={COLORS[i % COLORS.length]} />;
        }

        const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
        cumulativePercent += percent;
        const [endX, endY] = getCoordinatesForPercent(cumulativePercent);

        const largeArcFlag = percent > 0.5 ? 1 : 0;
        const pathData = [
          `M ${startX} ${startY}`, // Move
          `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`, // Arc
          `L 0 0`, // Line
        ].join(' ');

        return <path key={i} d={pathData} fill={COLORS[i % COLORS.length]} stroke="var(--rs-surface)" strokeWidth="0.02" />;
      })}
      {/* Donut hole */}
      <circle r="0.6" cx="0" cy="0" fill="var(--rs-surface)" />
    </svg>
  );
}

export default function PieChartSection({ data, onChange, onRemove }) {
  const title = data.title || 'A Day of My Life';
  const items = data.items || [];

  const updateTitle = (val) => onChange({ ...data, title: val });
  const updateItems = (newItems) => onChange({ ...data, items: newItems });

  const addItem = () => {
    updateItems([...items, { id: Date.now().toString(), label: 'New Activity', value: 10 }]);
  };

  const updateItem = (id, key, val) => {
    updateItems(items.map(i => i.id === id ? { ...i, [key]: val } : i));
  };

  const removeItem = (id) => {
    updateItems(items.filter(i => i.id !== id));
  };

  return (
    <div className="v3-doc-section v3-anim-fade-up">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">
          <PieChart size={13} className="v3-section-icon" />
          <input 
            value={title} 
            onChange={e => updateTitle(e.target.value)} 
            placeholder="Section Title" 
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'inherit', font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', flex: 1, padding: 0 }} 
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="v3-doc-add-btn" onClick={addItem}><Plus size={10} /> Add Slice</button>
          <button className="v3-doc-add-btn" onClick={onRemove} style={{ color: 'hsl(0,80%,60%)' }}><Trash2 size={10} /></button>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '32px', alignItems: 'center', padding: '16px 0' }}>
        <div style={{ flexShrink: 0 }}>
          <PieSvg data={items} />
        </div>
        
        <div style={{ flex: 1 }}>
          <Reorder.Group axis="y" values={items} onReorder={updateItems} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {items.map((item, idx) => (
              <Reorder.Item key={item.id} value={item} className="v3-doc-entry" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', position: 'relative', padding: '4px 0' }}>
                <div className="v3-drag-handle" title="Drag to reorder" style={{ position: 'static', opacity: 0.5 }}><GripVertical size={14} /></div>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: COLORS[idx % COLORS.length] }} />
                <input 
                  value={item.label} 
                  onChange={e => updateItem(item.id, 'label', e.target.value)} 
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--doc-text)', fontSize: '0.85rem' }} 
                  placeholder="Activity" 
                />
                <input 
                  type="number" 
                  value={item.value} 
                  onChange={e => updateItem(item.id, 'value', e.target.value)} 
                  style={{ width: '50px', background: 'transparent', border: 'none', outline: 'none', color: 'var(--doc-text)', fontSize: '0.85rem', textAlign: 'right' }} 
                  placeholder="Val" 
                />
                <button className="v3-doc-entry-remove" onClick={() => removeItem(item.id)}>
                  <Trash2 size={11} />
                </button>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        </div>
      </div>
    </div>
  );
}
