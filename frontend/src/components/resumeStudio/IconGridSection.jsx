import React from 'react';
import { LayoutGrid, Trash2, Plus, Star, Camera, Book, Music, Code, Coffee, Plane, Heart, Gamepad2, PenTool, Dumbbell } from 'lucide-react';

const ICON_MAP = {
  photography: Camera,
  photo: Camera,
  reading: Book,
  books: Book,
  music: Music,
  guitar: Music,
  coding: Code,
  programming: Code,
  coffee: Coffee,
  travel: Plane,
  traveling: Plane,
  health: Heart,
  fitness: Dumbbell,
  gym: Dumbbell,
  gaming: Gamepad2,
  games: Gamepad2,
  writing: PenTool,
  blogging: PenTool,
};

function getIconForLabel(label) {
  const key = label.toLowerCase().trim();
  for (const mapKey in ICON_MAP) {
    if (key.includes(mapKey)) {
      return ICON_MAP[mapKey];
    }
  }
  return Star;
}

export default function IconGridSection({ data, onChange, onRemove }) {
  const title = data.title || 'Passions & Hobbies';
  const items = data.items || [];

  const updateTitle = (val) => onChange({ ...data, title: val });
  const updateItems = (newItems) => onChange({ ...data, items: newItems });

  const addItem = () => {
    updateItems([...items, { id: Date.now().toString(), label: '' }]);
  };

  const updateItem = (id, val) => {
    updateItems(items.map(i => i.id === id ? { ...i, label: val } : i));
  };

  const removeItem = (id) => {
    updateItems(items.filter(i => i.id !== id));
  };

  return (
    <div className="v3-doc-section v3-anim-fade-up">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">
          <LayoutGrid size={13} className="v3-section-icon" />
          <input 
            value={title} 
            onChange={e => updateTitle(e.target.value)} 
            placeholder="Section Title" 
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'inherit', font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', flex: 1, padding: 0 }} 
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="v3-doc-add-btn" onClick={addItem}><Plus size={10} /> Add Item</button>
          <button className="v3-doc-add-btn" onClick={onRemove} style={{ color: 'hsl(0,80%,60%)' }}><Trash2 size={10} /></button>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px', paddingTop: '8px' }}>
        {items.map((item) => {
          const IconComponent = getIconForLabel(item.label);
          return (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', position: 'relative' }} className="v3-icon-grid-item">
              <button 
                className="v3-doc-entry-remove" 
                onClick={() => removeItem(item.id)}
                style={{ position: 'absolute', top: -8, right: -8, opacity: 0, transition: 'opacity 0.2s' }}
              >
                <Trash2 size={11} />
              </button>
              <div style={{ 
                width: '48px', height: '48px', borderRadius: '50%', 
                background: 'var(--rs-surface)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--canvas-accent, var(--doc-text))',
                border: '1px solid var(--doc-divider)'
              }}>
                <IconComponent size={20} />
              </div>
              <input 
                value={item.label} 
                onChange={e => updateItem(item.id, e.target.value)} 
                style={{ 
                  background: 'transparent', border: 'none', outline: 'none', 
                  color: 'var(--doc-text)', fontSize: '0.8rem', textAlign: 'center', width: '100%' 
                }} 
                placeholder="Label" 
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
