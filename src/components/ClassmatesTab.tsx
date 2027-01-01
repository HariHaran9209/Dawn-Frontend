import React, { useState } from 'react';
import { Copy, Mail, Phone, Plus, Trash2 } from 'lucide-react';
import { FollowUpAppData } from '../types/planner';

interface ContactsTabProps {
  data: FollowUpAppData;
  onAddContact: (
    name: string,
    rollNumber: string,
    section: string,
    roleTag: string,
    phone: string,
    email: string,
    commuteOrHostel: string,
    strengths: string,
    notes: string
  ) => void;
  onDeleteContact: (id: string) => void;
  onCopySuccess: (msg: string) => void;
}

const ROLE_PRESETS = ['Teacher / Faculty', 'HOD', 'Class Coordinator', 'Classmate', 'Lab Staff', 'Other'];

export const ContactsTab: React.FC<ContactsTabProps> = ({
  data,
  onAddContact,
  onDeleteContact,
  onCopySuccess,
}) => {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('All');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [section, setSection] = useState('');
  const [role, setRole] = useState('Teacher / Faculty');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [commute, setCommute] = useState('');
  const [strengths, setStrengths] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = data.contacts.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.rollNumber.toLowerCase().includes(q) ||
      c.roleTag.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.strengths.toLowerCase().includes(q) ||
      c.commuteOrHostel.toLowerCase().includes(q);

    const roleLower = c.roleTag.toLowerCase();
    const matchesGroup =
      group === 'All' ||
      (group === 'Teachers / HOD' &&
        (roleLower.includes('teacher') ||
          roleLower.includes('faculty') ||
          roleLower.includes('hod') ||
          roleLower.includes('coordinator') ||
          roleLower.includes('staff'))) ||
      (group === 'Classmates' &&
        (roleLower.includes('classmate') || roleLower.includes('student') || roleLower.includes('rep'))) ||
      (group === 'Bus / Hostel' &&
        (c.commuteOrHostel.toLowerCase().includes('bus') ||
          c.commuteOrHostel.toLowerCase().includes('hostel')));

    return matchesSearch && matchesGroup;
  });

  return (
    <>
      <div className="section-header">
        <div>
          <h3 className="section-title">Contact</h3>
          <p className="section-subtitle">{data.contacts.length} contact(s) saved</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={15} />
          Add Contact
        </button>
      </div>

      <div className="card">
        <input
          className="input"
          placeholder="Search name, role (HOD, Teacher, Classmate), phone, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chip-row">
          {['All', 'Teachers / HOD', 'Classmates', 'Bus / Hostel'].map((g) => (
            <button
              key={g}
              type="button"
              className={`chip ${group === g ? 'active' : ''}`}
              onClick={() => setGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          No contacts saved yet. Tap <strong>Add Contact</strong> to save teachers, HODs, or classmates.
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map((cm) => {
            const initials = cm.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0].toUpperCase())
              .join('');
            return (
              <div key={cm.id} className="card">
                <div className="section-header" style={{ alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--accent-dim)',
                        color: 'var(--accent)',
                        border: '1px solid var(--accent-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                        fontFamily: 'var(--font-mono)',
                        flexShrink: 0,
                      }}
                    >
                      {initials}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{cm.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {[cm.rollNumber, cm.section, cm.commuteOrHostel].filter(Boolean).join(' • ')}
                      </div>
                    </div>
                  </div>
                  <span className="pill pill-primary">{cm.roleTag}</span>
                </div>

                {cm.phone && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--mint)', fontWeight: 600 }}>
                    {cm.phone}
                  </div>
                )}
                {cm.strengths && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>
                    Subject / Dept: {cm.strengths}
                  </div>
                )}
                {cm.notes && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{cm.notes}</div>
                )}

                <div className="section-header" style={{ alignItems: 'center' }}>
                  <div className="chip-row">
                    {cm.phone && (
                      <a className="btn" href={`tel:${cm.phone}`} style={{ textDecoration: 'none' }}>
                        <Phone size={14} /> Call
                      </a>
                    )}
                    {cm.email && (
                      <a
                        className="btn"
                        href={`mailto:${cm.email}`}
                        style={{ textDecoration: 'none' }}
                      >
                        <Mail size={14} /> Email
                      </a>
                    )}
                    {cm.phone && (
                      <button
                        type="button"
                        className="btn"
                        onClick={() => {
                          navigator.clipboard?.writeText(`${cm.name}: ${cm.phone}`);
                          onCopySuccess(`Copied ${cm.name}'s phone number`);
                        }}
                      >
                        <Copy size={14} />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onDeleteContact(cm.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Add Contact</h3>
            <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Role</div>
            <div className="chip-row">
              {ROLE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip ${role === preset ? 'active' : ''}`}
                  onClick={() => setRole(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input className="input" placeholder="Custom Role / Designation" value={role} onChange={(e) => setRole(e.target.value)} />
            <input className="input" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className="input" placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="grid-2">
              <input className="input" placeholder="ID / Roll No (optional)" value={roll} onChange={(e) => setRoll(e.target.value)} />
              <input className="input" placeholder="Dept / Section (e.g. CSE)" value={section} onChange={(e) => setSection(e.target.value)} />
            </div>
            <input className="input" placeholder="Subject / Specialization (optional)" value={strengths} onChange={(e) => setStrengths(e.target.value)} />
            <input className="input" placeholder="Bus Route / Cabin / Notes (optional)" value={commute} onChange={(e) => setCommute(e.target.value)} />
            <input className="input" placeholder="Extra Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!name.trim()}
                onClick={() => {
                  onAddContact(name, roll, section, role, phone, email, commute, strengths, notes);
                  setName('');
                  setRoll('');
                  setSection('');
                  setPhone('');
                  setEmail('');
                  setCommute('');
                  setStrengths('');
                  setNotes('');
                  setShowAdd(false);
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
