import { Download, Moon, Sun } from 'lucide-react';
import type { VisualCardData } from '../types';

interface CardPreviewProps {
  card: VisualCardData;
  theme: 'light' | 'dark';
  onToggleTheme?: (next: 'light' | 'dark') => void;
  showXFrame?: boolean;
  fileName?: string;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function exportCardToPng(card: VisualCardData, theme: 'light' | 'dark', fileName = 'x-growth-card.png') {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isLight = theme === 'light';
  const bg = isLight ? '#ffffff' : '#111318';
  const fg = isLight ? '#111318' : '#f3f4f6';
  const muted = isLight ? '#5a606d' : '#9ca3af';
  const border = isLight ? '#e5e7eb' : '#2c3140';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle frame border
  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  roundRect(ctx, 26, 26, W - 52, H - 52, 24);
  ctx.stroke();

  // Eyebrow
  ctx.fillStyle = muted;
  ctx.font = '600 19px "JetBrains Mono", monospace';
  ctx.fillText((card.eyebrow || '@21CCABBAGE').toUpperCase(), 70, 92);

  // Title
  ctx.fillStyle = fg;
  ctx.font = '700 40px "Inter", -apple-system, sans-serif';
  const titleLines = wrapLines(ctx, card.title, W - 140).slice(0, 2);
  let y = 148;
  for (const line of titleLines) {
    ctx.fillText(line, 70, y);
    y += 48;
  }

  const contentTop = y + 18;

  if (card.leftItems?.length && card.rightItems?.length) {
    const gap = 28;
    const boxW = (W - 140 - gap) / 2;
    const boxH = 340;

    // Left (Bad / Before)
    ctx.fillStyle = isLight ? '#fef2f2' : '#271518';
    ctx.strokeStyle = isLight ? '#fecaca' : '#57252d';
    ctx.lineWidth = 2;
    roundRect(ctx, 70, contentTop, boxW, boxH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isLight ? '#991b1b' : '#fca5a5';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText((card.leftHeading || 'BEFORE').toUpperCase(), 100, contentTop + 46);

    ctx.fillStyle = isLight ? '#7f1d1d' : '#fecaca';
    ctx.font = '500 24px "Inter", sans-serif';
    let ly = contentTop + 98;
    for (const item of card.leftItems.slice(0, 4)) {
      const wrapped = wrapLines(ctx, `• ${item}`, boxW - 56);
      for (const wl of wrapped) {
        ctx.fillText(wl, 100, ly);
        ly += 33;
      }
      ly += 14;
    }

    // Right (Good / After)
    const rx = 70 + boxW + gap;
    ctx.fillStyle = isLight ? '#ecfdf5' : '#0e261f';
    ctx.strokeStyle = isLight ? '#a7f3d0' : '#1e5242';
    roundRect(ctx, rx, contentTop, boxW, boxH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isLight ? '#065f46' : '#6ee7b7';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText((card.rightHeading || 'AFTER').toUpperCase(), rx + 30, contentTop + 46);

    ctx.fillStyle = isLight ? '#064e3b' : '#d1fae5';
    ctx.font = '500 24px "Inter", sans-serif';
    let ry = contentTop + 98;
    for (const item of card.rightItems.slice(0, 4)) {
      const wrapped = wrapLines(ctx, `• ${item}`, boxW - 56);
      for (const wl of wrapped) {
        ctx.fillText(wl, rx + 30, ry);
        ry += 33;
      }
      ry += 14;
    }
  } else {
    // Code / Prompt card body
    const boxH = 340;
    ctx.fillStyle = isLight ? '#f3f4f6' : '#090a0f';
    ctx.strokeStyle = isLight ? '#e5e7eb' : '#232836';
    ctx.lineWidth = 2;
    roundRect(ctx, 70, contentTop, W - 140, boxH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isLight ? '#111827' : '#e2e8f0';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    const bodyLines = wrapLines(ctx, card.body || '', W - 200).slice(0, 9);
    let by = contentTop + 48;
    for (const line of bodyLines) {
      ctx.fillText(line, 100, by);
      by += 32;
    }
  }

  // Footer
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, H - 88);
  ctx.lineTo(W - 70, H - 88);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(card.footer || '21cabbagee.github.io', 70, H - 54);
  const tag = '@21ccabbage';
  const tw = ctx.measureText(tag).width;
  ctx.fillText(tag, W - 70 - tw, H - 54);

  const link = document.createElement('a');
  link.download = fileName;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function CardPreview({ card, theme, onToggleTheme, showXFrame = true, fileName }: CardPreviewProps) {
  const inner = (
    <div className={`visual-card ${theme}`}>
      <div className="visual-eyebrow">{card.eyebrow || '@21CCABBAGE'}</div>
      <h4 className="visual-title">{card.title}</h4>
      {card.leftItems?.length && card.rightItems?.length ? (
        <div className="visual-compare">
          <div className="visual-pane bad">
            <strong className="mono" style={{ fontSize: 10.5 }}>{card.leftHeading || 'BEFORE'}</strong>
            <ul>
              {card.leftItems.map((it, i) => (
                <li key={i}>{it}</li>
              ))}
            </ul>
          </div>
          <div className="visual-pane good">
            <strong className="mono" style={{ fontSize: 10.5 }}>{card.rightHeading || 'AFTER'}</strong>
            <ul>
              {card.rightItems.map((it, i) => (
                <li key={i}>{it}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <pre className="visual-code" style={{ margin: 0 }}>{card.body || ''}</pre>
      )}
      <div className="visual-footer">
        <span>{card.footer || '21cabbagee.github.io'}</span>
        <span>@21ccabbage</span>
      </div>
    </div>
  );

  return (
    <div className="stack" style={{ gap: 8 }}>
      {showXFrame ? (
        <div className="x-feed-frame">
          <div className="row-between" style={{ marginBottom: 8 }}>
            <span className="mono" style={{ fontSize: 10.5, color: '#71767b' }}>
              X dark-mode scroll preview ({theme === 'light' ? 'light card pops!' : 'dark card'})
            </span>
            <div className="row" style={{ gap: 6 }}>
              {onToggleTheme && (
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: '#16181c', color: '#e7e9ea', borderColor: '#2f3336' }}
                  onClick={() => onToggleTheme(theme === 'light' ? 'dark' : 'light')}
                >
                  {theme === 'light' ? <Moon size={12} /> : <Sun size={12} />}
                  {theme === 'light' ? 'Dark' : 'Light'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: '#16181c', color: '#e7e9ea', borderColor: '#2f3336' }}
                onClick={() => exportCardToPng(card, theme, fileName || `card-${Date.now()}.png`)}
              >
                <Download size={12} /> PNG
              </button>
            </div>
          </div>
          {inner}
        </div>
      ) : (
        inner
      )}
    </div>
  );
}
