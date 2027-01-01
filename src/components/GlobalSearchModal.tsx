import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { GlobalSearchHit, searchAcrossApp } from '../domain/productivityEngine';
import type { FollowUpAppData } from '../types/planner';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: FollowUpAppData;
  onNavigateHit: (hit: GlobalSearchHit) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  data,
  onNavigateHit,
}) => {
  const [query, setQuery] = useState('');

  const hits = useMemo(() => searchAcrossApp(data, query), [data, query]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ maxWidth: 640, maxHeight: '80vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="section-header" style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={18} />
            <div>
              <h3 className="section-title">Search Everything</h3>
              <p className="section-subtitle">
                To-Dos, Shared Notes, Question Bank, Syllabus, Journal &amp; Contacts
              </p>
            </div>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <input
          className="input"
          placeholder="Type any topic, question, note, contact, or task..."
          value={query}
          autoFocus
          onChange={(e) => setQuery(e.target.value)}
        />

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!query.trim() ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem', padding: '12px 4px' }}>
              Start typing to jump straight into any module without hunting through tabs.
            </div>
          ) : hits.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem', padding: '12px 4px' }}>
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.id}
                type="button"
                className="btn"
                style={{
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  padding: '10px 12px',
                }}
                onClick={() => {
                  onNavigateHit(hit);
                  onClose();
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {hit.title}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {hit.subtitle}
                  </div>
                </div>
                <span className="pill">{hit.badge}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
