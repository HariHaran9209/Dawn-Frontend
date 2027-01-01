import React, { useEffect, useState } from 'react';
import { Plus, Send, X } from 'lucide-react';
import {
  CoachChatMessage,
  clearCoachMessages,
  fetchCoachMessages,
  sendCoachMessage,
} from '../data/storage';

interface CoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendUrl: string;
  appSecret: string;
  contextSummary: string;
  prefillPrompt: string | null;
  onConsumePrefill: () => void;
  onAddSuggestedTodo?: (title: string) => void;
}

const COACH_QUICK_PROMPTS = [
  'I am procrastinating right now — give me one 5-minute action to start.',
  'Build my exam revision plan for today from my weakest subjects.',
  'Audit my sleep, focus, spending, and habits today.',
];

export const CoachModal: React.FC<CoachModalProps> = ({
  isOpen,
  onClose,
  backendUrl,
  appSecret,
  contextSummary,
  prefillPrompt,
  onConsumePrefill,
  onAddSuggestedTodo,
}) => {
  const [messages, setMessages] = useState<CoachChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (raw: string) => {
    const text = raw.trim();
    if (!text || loading) return;
    const userMsg: CoachChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    const res = await sendCoachMessage(backendUrl, appSecret, text, contextSummary);
    setMessages((prev) => [
      ...prev,
      {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: res.reply,
      },
    ]);
    setLoading(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void fetchCoachMessages(backendUrl, appSecret).then((loaded) => {
      if (active && loaded.length > 0) {
        setMessages((prev) => (prev.length === 0 ? loaded : prev));
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, backendUrl, appSecret]);

  useEffect(() => {
    if (isOpen && prefillPrompt) {
      onConsumePrefill();
      void handleSend(prefillPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, prefillPrompt]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 640, height: '80vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div>
            <h3 className="section-title">Discipline Coach</h3>
            <p className="section-subtitle">
              Live context synced • persistent history when connected to backend
            </p>
          </div>
          <div className="chip-row">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setMessages([]);
                void clearCoachMessages(backendUrl, appSecret);
              }}
            >
              Clear
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="chip-row">
          {COACH_QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              type="button"
              className="chip"
              style={{ fontSize: '0.74rem' }}
              onClick={() => void handleSend(qp)}
            >
              {qp.split('—')[0].trim()}
            </button>
          ))}
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: '4px 0',
          }}
        >
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', color: 'var(--text-muted)', textAlign: 'center' }}>
              Ask anything or tap a quick prompt above — Dawn sends your live schedule, backlog &amp; exam readiness automatically.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background:
                    m.role === 'user' ? 'var(--accent-dim)' : 'var(--surface-variant)',
                  border: m.role === 'user' ? '1px solid var(--accent-border)' : '1px solid var(--outline)',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.9rem',
                  lineHeight: 1.45,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <span>{m.text}</span>
                {m.role === 'assistant' && onAddSuggestedTodo && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ alignSelf: 'flex-start', padding: '3px 8px', fontSize: '0.72rem' }}
                    onClick={() => {
                      const firstLine = m.text
                        .split('\n')
                        .map((l) => l.replace(/^[-*\d.)\s]+/, '').trim())
                        .find((l) => l.length > 6);
                      if (firstLine) onAddSuggestedTodo(firstLine.slice(0, 100));
                    }}
                  >
                    <Plus size={12} /> Turn 1st action into To-Do
                  </button>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="pill" style={{ alignSelf: 'flex-start' }}>
              Thinking…
            </div>
          )}
        </div>

        <form
          style={{ display: 'flex', gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend(input);
          }}
        >
          <input
            className="input"
            placeholder="Message Discipline Coach..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!input.trim() || loading}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
};
