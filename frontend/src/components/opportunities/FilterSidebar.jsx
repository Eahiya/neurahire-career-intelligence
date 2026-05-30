import React from 'react';
import { Sparkles, MapPin, Building2, TrendingUp, DollarSign } from 'lucide-react';

export default function FilterSidebar({ activeFilter, onSelectFilter }) {
  const filters = [
    { id: "Best Matches", label: "Best Matches", icon: Sparkles, color: "#818cf8" },
    { id: "Remote", label: "Remote", icon: MapPin, color: "#34d399" },
    { id: "Startups", label: "Startups", icon: TrendingUp, color: "#fbbf24" },
    { id: "Enterprise", label: "Enterprise", icon: Building2, color: "#f87171" },
    { id: "High Salary", label: "High Salary", icon: DollarSign, color: "#a78bfa" },
  ];

  return (
    <aside style={{ 
      display: "flex", 
      flexDirection: "column", 
      gap: "0.5rem",
      position: "sticky",
      top: "100px" // ensure it sticks when scrolling
    }}>
      <div style={{ marginBottom: "1rem", paddingLeft: "0.5rem" }}>
        <h4 style={{ color: "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>Views</h4>
      </div>
      
      {filters.map((filter) => {
        const isActive = activeFilter === filter.id;
        const Icon = filter.icon;
        
        return (
          <button
            key={filter.id}
            onClick={() => onSelectFilter(filter.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              background: isActive ? "rgba(255,255,255,0.06)" : "transparent",
              border: "none",
              color: isActive ? "#fff" : "#a1a1aa",
              padding: "0.6rem 1rem",
              borderRadius: "10px",
              fontSize: "0.9rem",
              fontWeight: isActive ? "600" : "500",
              cursor: "pointer",
              transition: "all 0.2s ease",
              width: "100%",
              textAlign: "left"
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                e.currentTarget.style.color = "#d1d5db";
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "#a1a1aa";
              }
            }}
          >
            <Icon size={16} style={{ color: isActive ? filter.color : "#71717a", transition: "color 0.2s ease" }} />
            {filter.label}
          </button>
        );
      })}
    </aside>
  );
}
