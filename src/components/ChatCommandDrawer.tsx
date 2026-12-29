import { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { api } from '../api';
import type { HookOption, TabId } from '../types';

interface ChatCommandDrawerProps {
  open: boolean;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: TabId) => void;
  onPrefillHooks: (text: string, hooks: HookOption[]) => void;
}

interface Msg {
  role: 'user' | 'assistant';
  text: string;
}

export function ChatCommandDrawer({
  open,
  onClose,
  onRefresh,
  onNavigate,
  onPrefillHooks,
}: ChatCommandDrawerProps) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      text: 'Plain-English command bar ready. Try:\n• "add creator @naval"\n• "run pipeline"\n• "write 10 hooks about AI Builder Summit"\n• "analyze my posts"',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setBusy(true);
    try {
      const res = await api.sendCommand(text);
      setMessages((m) => [...m, { role: 'assistant', text: res.reply }]);
      if (res.action === 'refresh') {
        await onRefresh();
      }
      if (res.action === 'hooks' && res.hooks) {
        onPrefillHooks(res.prefillText || text, res.hooks);
      }
      if (res.navigateTab) {
        onNavigate(res.navigateTab as TabId);
      }
    } catch (err: any) {
      setMessages((m) => [...m, { role: 'assistant', text: `Error: ${err.message}` }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="chat-panel" aria-label="Plain-English studio command chat">
      <div className="dialog-head" style={{ padding: '11px 14px' }}>
        <div className="row" style={{ gap: 7 }}>
          <MessageSquare size={15} />
          <strong style={{ fontSize: 13 }}>Studio Command Chat</strong>
        </div>
        <button type="button" className="btn btn-icon btn-sm" aria-label="Close chat" onClick={onClose}>
          <X size={14} />
        </button>
      </div>
      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.role}`}>{m.text}</div>
        ))}
      </div>
      <form
        onSubmit={submit}
        className="row"
        style={{ padding: 10, borderTop: '1px solid var(--border)', gap: 8 }}
      >
        <input
          className="input"
          style={{ flex: 1 }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask in plain English…"
          disabled={busy}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy} aria-label="Send command">
          <Send size={13} />
        </button>
      </form>
    </aside>
  );
}
