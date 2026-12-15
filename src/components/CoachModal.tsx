import React, { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { CoachChatMessage, sendCoachMessage } from '../data/storage';

interface CoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendUrl: string;
  appSecret: string;
  contextSummary: string;
  prefillPrompt: string | null;
  onConsumePrefill: () => void;
}

export const CoachModal: React.FC<CoachModalProps> = ({
  isOpen,
  onClose,
  backendUrl,
  appSecret,
  contextSummary,
  prefillPrompt,
  onConsumePrefill,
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
              Direct accountability powered by your live planner metrics
            </p>
          </div>
          <div className="chip-row">
            <button type="button" className="btn" onClick={() => setMessages([])}>
              Clear
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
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
              Ask anything or trigger a daily check-in from the Today tab.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius: 16,
                  background:
                    m.role === 'user' ? 'var(--primary-container)' : 'var(--surface-variant)',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.9rem',
                  lineHeight: 1.45,
                }}
              >
                {m.text}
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
