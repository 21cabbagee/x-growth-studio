import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, KeyRound, RefreshCw, X, XCircle } from 'lucide-react';
import { api, isStaticMode } from '../api';
import { getBrowserGeminiKey, setBrowserGeminiKey } from '../staticEngine';
import type { EnvStatus } from '../types';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  envStatus: EnvStatus;
  onEnvUpdated: (next: EnvStatus) => void;
}

export function SettingsDialog({ open, onClose, envStatus, onEnvUpdated }: SettingsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [testing, setTesting] = useState(false);
  const [browserKey, setBrowserKey] = useState(() => getBrowserGeminiKey());
  const staticHost = isStaticMode();
  const [results, setResults] = useState<{
    apify?: { ok: boolean; message: string };
    gemini?: { ok: boolean; message: string };
    anthropic?: { ok: boolean; message: string };
  }>({});

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Fallback light-dismiss for browsers without `closedby`
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const runTest = async () => {
    setTesting(true);
    try {
      const res = await api.testSettings();
      setResults({ apify: res.apify, gemini: res.gemini, anthropic: res.anthropic });
      onEnvUpdated(res.envStatus);
    } finally {
      setTesting(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="studio-dialog"
      closedby="any"
      aria-labelledby="settings-title"
      onClose={() => {
        if (ref.current) ref.current.returnValue = '';
        onClose();
      }}
    >
      <div className="dialog-head">
        <div className="row" style={{ gap: 8 }}>
          <KeyRound size={17} />
          <h1 id="settings-title" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            API Setup &amp; Local .env Guide
          </h1>
        </div>
        <button type="button" className="btn btn-icon btn-sm" aria-label="Close settings" onClick={onClose}>
          <X size={15} />
        </button>
      </div>

      <div className="dialog-body stack" style={{ gap: 16 }}>
        {staticHost ? (
          <div className="card-subtle stack" style={{ gap: 8, borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border))' }}>
            <strong style={{ fontSize: 13 }}>GitHub Pages Mode (Browser-Only Storage)</strong>
            <p className="small muted" style={{ margin: 0 }}>
              You&apos;re using the \$0 hosted static app. Paste your free <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Gemini API key</a> below to enable live AI right inside this browser (stored only in your device&apos;s <code className="mono">localStorage</code> and sent directly to Google).
            </p>
            <div className="row" style={{ gap: 8 }}>
              <input
                type="password"
                className="input mono"
                style={{ flex: 1 }}
                value={browserKey}
                onChange={(e) => setBrowserKey(e.target.value)}
                placeholder="AIza..."
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setBrowserGeminiKey(browserKey);
                  onEnvUpdated({
                    ...envStatus,
                    gemini: { ...envStatus.gemini, configured: Boolean(browserKey.trim()) },
                  });
                }}
              >
                Save Key
              </button>
              {browserKey && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setBrowserKey('');
                    setBrowserGeminiKey('');
                    onEnvUpdated({ ...envStatus, gemini: { ...envStatus.gemini, configured: false } });
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        ) : (
          <p className="small muted" style={{ margin: 0 }}>
            Keys live strictly in your local <code className="mono">.env</code> file (never sent to the browser or committed to git). Copy <code className="mono">.env.example</code> to <code className="mono">.env</code>, paste the keys below, and restart <code className="mono">npm run dev</code>.
          </p>
        )}

        {[
          {
            key: 'gemini',
            label: '1. Gemini API — $0 Live AI (Free Tier)',
            envVar: 'GEMINI_API_KEY',
            link: 'https://aistudio.google.com',
            purpose: 'Handles visual analysis AND full live hook generation, viral remixing, threads & audits for $0 when Anthropic is left blank.',
            status: envStatus.gemini.configured,
            res: results.gemini,
          },
          {
            key: 'apify',
            label: '2. Apify API — X Scraper ($5/mo Free Credit)',
            envVar: 'APIFY_API_KEY',
            link: 'https://apify.com',
            purpose: 'Optional: scrapes competitor followers, top viral posts, and reply signals automatically on the free tier.',
            status: envStatus.apify.configured,
            res: results.apify,
          },
          {
            key: 'anthropic',
            label: '3. Anthropic API — Optional Paid Upgrade',
            envVar: 'ANTHROPIC_API_KEY',
            link: 'https://console.anthropic.com',
            purpose: 'Optional: overrides Gemini for text/hooks with Claude if you want later.',
            status: envStatus.anthropic.configured,
            res: results.anthropic,
          },
        ].map((item) => (
          <div key={item.key} className="card-subtle stack" style={{ gap: 6 }}>
            <div className="row-between">
              <strong style={{ fontSize: 13.5 }}>{item.label}</strong>
              <span className={`pill ${item.status ? 'live' : 'warn'}`}>
                <span className="pill-dot" />
                {item.status ? 'Configured' : 'Not set (fallback active)'}
              </span>
            </div>
            <div className="small muted">{item.purpose}</div>
            <div className="row-between">
              <code className="mono small">{item.envVar}=...</code>
              <a className="small" href={item.link} target="_blank" rel="noreferrer">
                Get key →
              </a>
            </div>
            {item.res && (
              <div className="row small" style={{ color: item.res.ok ? 'var(--ok)' : 'var(--warn)' }}>
                {item.res.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                <span>{item.res.message}</span>
              </div>
            )}
          </div>
        ))}

        <div className="log-console">
          <div># Quick setup in terminal</div>
          <div>cp .env.example .env</div>
          <div># paste your keys into .env, then run:</div>
          <div>npm run dev</div>
        </div>

        <div className="row-between">
          <button type="button" className="btn btn-primary" disabled={testing} onClick={runTest}>
            <RefreshCw size={13} /> {testing ? 'Testing…' : 'Test Live Connections'}
          </button>
          <button type="button" className="btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </dialog>
  );
}
