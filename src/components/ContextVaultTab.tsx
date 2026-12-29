import { useState, useEffect } from 'react';
import { Copy, FileCode2, FileText, Save } from 'lucide-react';
import type { ContextFile } from '../types';

interface ContextVaultTabProps {
  files: ContextFile[];
  onSave: (fileId: string, content: string) => Promise<void>;
  notify: (msg: string) => void;
}

export function ContextVaultTab({ files, onSave, notify }: ContextVaultTabProps) {
  const [activeId, setActiveId] = useState(files[0]?.id || 'brand-dna.md');
  const current = files.find((f) => f.id === activeId) || files[0];
  const [content, setContent] = useState(current?.content || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (current) setContent(current.content);
  }, [current?.id, current?.updatedAt]);

  const dirty = current ? content !== current.content : false;

  const handleSave = async () => {
    if (!current) return;
    setSaving(true);
    try {
      await onSave(current.id, content);
    } finally {
      setSaving(false);
    }
  };

  const copyAllForClaudeProject = () => {
    const bundle = files.map((f) => `===== ${f.id} =====\n${f.content}`).join('\n\n');
    navigator.clipboard.writeText(bundle);
    notify('Copied all 5 context files for Claude Code / Claude Projects!');
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Context Vault (Claude Project Folder)</h2>
          <p className="section-desc">
            Every file here is synced directly with <code className="mono">./context/</code> on disk. Edit in the UI or open this project folder in VS Code / Claude Code — both stay 100% in sync.
          </p>
        </div>
        <button type="button" className="btn" onClick={copyAllForClaudeProject}>
          <Copy size={13} /> Copy Full Pack for Claude Project
        </button>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(240px, 0.34fr) minmax(0, 1fr)', alignItems: 'start' }}>
        <div className="card stack" style={{ gap: 8 }}>
          <strong className="mono small muted">./CONTEXT/</strong>
          {files.map((f) => {
            const selected = f.id === current?.id;
            return (
              <button
                key={f.id}
                type="button"
                className={`hook-card ${selected ? 'selected' : ''}`}
                style={{ textAlign: 'left', width: '100%' }}
                onClick={() => setActiveId(f.id)}
              >
                <div className="row" style={{ gap: 7 }}>
                  {f.format === 'json' ? <FileCode2 size={14} /> : <FileText size={14} />}
                  <strong style={{ fontSize: 13 }}>{f.label}</strong>
                </div>
                <span className="mono muted" style={{ fontSize: 11 }}>{f.id}</span>
                <span className="small muted">{f.description}</span>
              </button>
            );
          })}
        </div>

        {current && (
          <div className="card stack">
            <div className="row-between">
              <div>
                <strong className="mono" style={{ fontSize: 14 }}>{current.id}</strong>
                <div className="small muted">
                  {current.format.toUpperCase()} · {current.bytes.toLocaleString()} bytes
                  {dirty ? ' · unsaved changes' : ' · synced to disk'}
                </div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    navigator.clipboard.writeText(content);
                    notify(`Copied ${current.id}`);
                  }}
                >
                  <Copy size={12} /> Copy
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!dirty || saving}
                  onClick={handleSave}
                >
                  <Save size={12} /> {saving ? 'Saving…' : 'Save to Disk'}
                </button>
              </div>
            </div>
            <textarea
              className="textarea mono"
              rows={24}
              style={{ lineHeight: 1.55, fontSize: 12.5 }}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
