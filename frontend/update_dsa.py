import sys
import re

with open('e:/AI-Resume-Analyzer/frontend/src/styles/dsa.css', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace :root
new_root = """/* ─────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────── */
:root {
  --dsa-bg: #050505;
  --dsa-surface: rgba(22, 23, 28, 0.65);
  --dsa-surface-2: rgba(30, 32, 38, 0.75);
  --dsa-surface-3: rgba(45, 48, 56, 0.85);
  --dsa-border: rgba(99, 102, 241, 0.15);
  --dsa-border-hover: rgba(99, 102, 241, 0.45);
  --dsa-accent: #6366f1;
  --dsa-accent-glow: rgba(99, 102, 241, 0.3);
  --dsa-accent-2: #a855f7;
  --dsa-green: #10b981;
  --dsa-green-glow: rgba(16, 185, 129, 0.25);
  --dsa-red: #ef4444;
  --dsa-red-glow: rgba(239, 68, 68, 0.25);
  --dsa-yellow: #f59e0b;
  --dsa-yellow-glow: rgba(245, 158, 11, 0.25);
  --dsa-text: #f8fafc;
  --dsa-text-muted: #94a3b8;
  --dsa-text-dim: #64748b;
  --dsa-easy: #10b981;
  --dsa-medium: #f59e0b;
  --dsa-hard: #ef4444;
  --dsa-radius: 12px;
  --dsa-radius-sm: 8px;
  --dsa-font-mono: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
  --dsa-glass-blur: blur(16px);
}"""
content = re.sub(r'/\* ───+[\s\S]*?:root \{[\s\S]*?\}', new_root, content, count=1)

# Replace .dsa-workspace
new_workspace = """.dsa-workspace {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--dsa-bg);
  color: var(--dsa-text);
  font-family: 'Inter', 'Segoe UI', sans-serif;
  overflow: hidden;
  position: relative;
}

.dsa-workspace::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: radial-gradient(circle at 15% 50%, rgba(99, 102, 241, 0.08), transparent 40%),
              radial-gradient(circle at 85% 30%, rgba(168, 85, 247, 0.08), transparent 40%);
  pointer-events: none;
  z-index: 0;
}"""
content = re.sub(r'\.dsa-workspace \{[\s\S]*?\}', new_workspace, content, count=1)

# Replace .dsa-topbar
new_topbar = """.dsa-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 52px;
  background: rgba(5, 5, 5, 0.6);
  backdrop-filter: var(--dsa-glass-blur);
  -webkit-backdrop-filter: var(--dsa-glass-blur);
  border-bottom: 1px solid var(--dsa-border);
  flex-shrink: 0;
  z-index: 100;
  box-shadow: 0 4px 24px rgba(0,0,0,0.4);
}"""
content = re.sub(r'\.dsa-topbar \{[\s\S]*?\}', new_topbar, content, count=1)

# Replace .dsa-timer
new_timer = """.dsa-timer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--dsa-font-mono);
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--dsa-accent);
  background: rgba(99, 102, 241, 0.1);
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid var(--dsa-border);
  box-shadow: 0 0 12px var(--dsa-accent-glow);
}"""
content = re.sub(r'\.dsa-timer \{[\s\S]*?\}', new_timer, content, count=1)

# Main split padding
content = re.sub(r'\.dsa-main \{[\s\S]*?\}', """.dsa-main {
  display: flex;
  flex: 1;
  overflow: hidden;
  gap: 12px;
  padding: 12px;
  background: transparent;
  z-index: 1;
}""", content, count=1)

# Panels
content = re.sub(r'\.dsa-problem-panel \{[\s\S]*?\}', """.dsa-problem-panel {
  width: 100%;
  height: 100%;
  background: var(--dsa-surface);
  backdrop-filter: var(--dsa-glass-blur);
  -webkit-backdrop-filter: var(--dsa-glass-blur);
  border: 1px solid var(--dsa-border);
  border-radius: var(--dsa-radius);
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}""", content, count=1)

content = re.sub(r'\.dsa-editor-panel \{[\s\S]*?\}', """.dsa-editor-panel {
  width: 100%;
  height: 100%;
  background: var(--dsa-surface);
  backdrop-filter: var(--dsa-glass-blur);
  -webkit-backdrop-filter: var(--dsa-glass-blur);
  border: 1px solid var(--dsa-border);
  border-radius: var(--dsa-radius);
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}""", content, count=1)

content = re.sub(r'\.dsa-console-panel \{[\s\S]*?\}', """.dsa-console-panel {
  width: 100%;
  height: 100%;
  background: var(--dsa-surface);
  backdrop-filter: var(--dsa-glass-blur);
  -webkit-backdrop-filter: var(--dsa-glass-blur);
  border: 1px solid var(--dsa-border);
  border-radius: var(--dsa-radius);
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}""", content, count=1)

# Tabs
new_tabs = """.dsa-panel-tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--dsa-border);
  background: rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
  padding: 8px 12px;
}

.dsa-tab {
  padding: 6px 14px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--dsa-text-muted);
  cursor: pointer;
  border-radius: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid transparent;
}

.dsa-tab:hover {
  color: var(--dsa-text);
  background: rgba(255, 255, 255, 0.05);
}

.dsa-tab.active {
  color: var(--dsa-text);
  background: var(--dsa-accent-glow);
  border: 1px solid var(--dsa-accent);
  box-shadow: 0 0 10px var(--dsa-accent-glow);
}"""
content = re.sub(r'\.dsa-panel-tabs \{[\s\S]*?\.dsa-tab\.active \{[\s\S]*?\}', new_tabs, content, count=1)


new_editor_topbar = """.dsa-editor-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  height: 44px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 1px solid var(--dsa-border);
  flex-shrink: 0;
}"""
content = re.sub(r'\.dsa-editor-topbar \{[\s\S]*?\}', new_editor_topbar, content, count=1)


new_buttons = """.dsa-btn {
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 8px;
  letter-spacing: 0.02em;
}

.dsa-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dsa-btn-ghost {
  background: rgba(255, 255, 255, 0.05);
  color: var(--dsa-text);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dsa-btn-ghost:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}

.dsa-btn-run {
  background: rgba(99, 102, 241, 0.15);
  color: #818cf8;
  border: 1px solid var(--dsa-accent);
}

.dsa-btn-run:hover:not(:disabled) {
  background: var(--dsa-accent);
  color: white;
  box-shadow: 0 4px 15px var(--dsa-accent-glow);
  transform: translateY(-1px);
}

.dsa-btn-submit {
  background: var(--dsa-green);
  color: white;
  box-shadow: 0 4px 15px var(--dsa-green-glow);
}

.dsa-btn-submit:hover:not(:disabled) {
  background: #34d399;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.dsa-btn-interview {
  background: linear-gradient(135deg, #f43f5e, #8b5cf6);
  color: white;
  box-shadow: 0 4px 15px rgba(244, 63, 94, 0.3);
}

.dsa-btn-interview:hover:not(:disabled) {
  background: linear-gradient(135deg, #fb118e, #a855f7);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(244, 63, 94, 0.5);
}"""
content = re.sub(r'\.dsa-btn \{[\s\S]*?\.dsa-btn-interview:hover:not\(:disabled\) \{[\s\S]*?\}', new_buttons, content, count=1)


new_resize = """/* Resizable Panels Styling */
.dsa-resize-handle {
  flex: 0 0 12px;
  background-color: transparent;
  transition: all 0.3s;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dsa-resize-handle::after {
  content: '';
  position: absolute;
  background: var(--dsa-border);
  transition: all 0.3s;
  border-radius: 4px;
}

.dsa-resize-handle.vertical { margin: 0 -4px; cursor: col-resize; }
.dsa-resize-handle.vertical::after { width: 2px; height: 30px; }
.dsa-resize-handle.vertical:hover::after, .dsa-resize-handle[data-resize-handle-active].vertical::after { 
  background: var(--dsa-accent); 
  box-shadow: 0 0 10px var(--dsa-accent); 
  width: 4px; 
  height: 40px; 
}

.dsa-resize-handle.horizontal { margin: -4px 0; cursor: row-resize; }
.dsa-resize-handle.horizontal::after { height: 2px; width: 30px; }
.dsa-resize-handle.horizontal:hover::after, .dsa-resize-handle[data-resize-handle-active].horizontal::after { 
  background: var(--dsa-accent); 
  box-shadow: 0 0 10px var(--dsa-accent); 
  height: 4px; 
  width: 40px; 
}"""

content = re.sub(r'/\* Resizable Panels Styling \*/[\s\S]*?\}\s*(?=\/\* Leetcode Style Testcase Pills \*/)', new_resize + "\n\n", content)


new_console_header = """.dsa-console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  height: 44px;
  border-bottom: 1px solid var(--dsa-border);
  background: rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
}"""
content = re.sub(r'\.dsa-console-header \{[\s\S]*?\}', new_console_header, content, count=1)

with open('e:/AI-Resume-Analyzer/frontend/src/styles/dsa.css', 'w', encoding='utf-8') as f:
    f.write(content)
