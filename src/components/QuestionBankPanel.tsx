import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ParsedQuestionDraft,
  draftsToQuestionBankItems,
  extractTextFromDocxFile,
  parseQuestionBankCsv,
  parseQuestionBankJson,
  parseQuestionBankText,
  parseQuestionBankViaBackend,
} from '../domain/questionBankParser';
import { createDefaultQuestionBank } from '../data/questionBankSeed';
import type { FollowUpAppData, QuestionBankItem } from '../types/planner';

interface QuestionBankPanelProps {
  data: FollowUpAppData;
  onToggleQuestion: (id: string) => void;
  onSaveQuestion: (
    existingId: string | null,
    subjectId: string,
    unitNumber: number,
    marks: number,
    question: string,
    btLevel: string,
    notes: string
  ) => void;
  onBulkAddQuestions: (items: QuestionBankItem[]) => void;
  onDeleteQuestion: (id: string) => void;
  onRestoreBundled: (defaults: QuestionBankItem[]) => void;
  onNotify: (msg: string) => void;
}

type MarksFilter = 'ALL' | '2' | '8' | '16' | 'OTHER';
type StatusFilter = 'ALL' | 'PENDING' | 'DONE';

function marksBucketLabel(marks: number): string {
  if (marks === 2) return 'Part A — 2 Marks';
  if (marks === 8) return 'Part B — 8 Marks';
  if (marks === 16) return 'Part C — 16 Marks';
  return `Other — ${marks} Marks`;
}

function marksSortOrder(marks: number): number {
  if (marks === 2) return 1;
  if (marks === 8) return 2;
  if (marks === 16) return 3;
  return 100 + marks;
}

export const QuestionBankPanel: React.FC<QuestionBankPanelProps> = ({
  data,
  onToggleQuestion,
  onSaveQuestion,
  onBulkAddQuestions,
  onDeleteQuestion,
  onRestoreBundled,
  onNotify,
}) => {
  const items = data.questionBankItems ?? [];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const subjectMap = useMemo(
    () => new Map(data.subjects.map((s) => [s.id, s])),
    [data.subjects]
  );

  // Pick a sensible initial subject (first subject that has questions, else first non-lab subject)
  const defaultSubjectId = useMemo(() => {
    const withItems = data.subjects.find((s) => items.some((q) => q.subjectId === s.id));
    return withItems?.id ?? data.subjects[0]?.id ?? 'mc';
  }, [data.subjects, items]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(defaultSubjectId);
  const [selectedUnit, setSelectedUnit] = useState<number>(0); // 0 = All Units
  const [marksFilter, setMarksFilter] = useState<MarksFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [query, setQuery] = useState('');

  // Add / Edit modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formSubjectId, setFormSubjectId] = useState<string>(defaultSubjectId);
  const [formUnit, setFormUnit] = useState<number>(1);
  const [formMarks, setFormMarks] = useState<string>('2');
  const [formQuestion, setFormQuestion] = useState('');
  const [formBtLevel, setFormBtLevel] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [bulkMode, setBulkMode] = useState(false);

  // Upload preview modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadSubjectId, setUploadSubjectId] = useState<string>(defaultSubjectId);
  const [uploadDefaultUnit, setUploadDefaultUnit] = useState<number>(1);
  const [uploadDefaultMarks, setUploadDefaultMarks] = useState<number>(2);
  const [uploadFilename, setUploadFilename] = useState('');
  const [uploadDrafts, setUploadDrafts] = useState<ParsedQuestionDraft[]>([]);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState('');
  const [pasteRawText, setPasteRawText] = useState('');

  // Active subjects to show in selector chips (non-lab subjects + any subject with questions)
  const selectableSubjects = useMemo(() => {
    const filtered = data.subjects.filter(
      (s) =>
        s.id !== 'lib' &&
        !s.id.endsWith('lab') ||
        items.some((q) => q.subjectId === s.id)
    );
    return filtered.length > 0 ? filtered : data.subjects;
  }, [data.subjects, items]);

  const subjectItems = useMemo(
    () => items.filter((q) => q.subjectId === selectedSubjectId),
    [items, selectedSubjectId]
  );

  const hasOtherMarks = useMemo(
    () => subjectItems.some((q) => q.marks !== 2 && q.marks !== 8 && q.marks !== 16),
    [subjectItems]
  );

  // Progress stats
  const totalAll = items.length;
  const doneAll = items.filter((q) => q.isCompleted).length;
  const subjTotal = subjectItems.length;
  const subjDone = subjectItems.filter((q) => q.isCompleted).length;
  const subjPct = subjTotal === 0 ? 0 : Math.round((subjDone * 100) / subjTotal);

  const unitCounts = useMemo(() => {
    const counts: Record<number, { total: number; done: number }> = {};
    for (let u = 1; u <= 5; u += 1) counts[u] = { total: 0, done: 0 };
    for (const q of subjectItems) {
      const u = Math.min(5, Math.max(1, q.unitNumber));
      counts[u].total += 1;
      if (q.isCompleted) counts[u].done += 1;
    }
    return counts;
  }, [subjectItems]);

  const marksSummary = useMemo(() => {
    const scope =
      selectedUnit === 0
        ? subjectItems
        : subjectItems.filter((q) => q.unitNumber === selectedUnit);
    const make = (pred: (m: number) => boolean) => {
      const list = scope.filter((q) => pred(q.marks));
      return { total: list.length, done: list.filter((q) => q.isCompleted).length };
    };
    return {
      m2: make((m) => m === 2),
      m8: make((m) => m === 8),
      m16: make((m) => m === 16),
      other: make((m) => m !== 2 && m !== 8 && m !== 16),
    };
  }, [subjectItems, selectedUnit]);

  const filteredItems = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return subjectItems.filter((item) => {
      if (selectedUnit !== 0 && item.unitNumber !== selectedUnit) return false;
      if (marksFilter === '2' && item.marks !== 2) return false;
      if (marksFilter === '8' && item.marks !== 8) return false;
      if (marksFilter === '16' && item.marks !== 16) return false;
      if (
        marksFilter === 'OTHER' &&
        (item.marks === 2 || item.marks === 8 || item.marks === 16)
      ) {
        return false;
      }
      if (statusFilter === 'PENDING' && item.isCompleted) return false;
      if (statusFilter === 'DONE' && !item.isCompleted) return false;
      if (qLower) {
        const hit =
          item.question.toLowerCase().includes(qLower) ||
          item.btLevel.toLowerCase().includes(qLower) ||
          item.notes.toLowerCase().includes(qLower);
        if (!hit) return false;
      }
      return true;
    });
  }, [subjectItems, selectedUnit, marksFilter, statusFilter, query]);

  // Group filtered items by unit -> marks
  const groupedByUnit = useMemo(() => {
    const map = new Map<number, Map<number, QuestionBankItem[]>>();
    for (const item of filteredItems) {
      let marksMap = map.get(item.unitNumber);
      if (!marksMap) {
        marksMap = new Map();
        map.set(item.unitNumber, marksMap);
      }
      const list = marksMap.get(item.marks) ?? [];
      list.push(item);
      marksMap.set(item.marks, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([unitNumber, marksMap]) => ({
        unitNumber,
        sections: Array.from(marksMap.entries())
          .sort(([a], [b]) => marksSortOrder(a) - marksSortOrder(b))
          .map(([marks, qs]) => ({ marks, questions: qs })),
      }));
  }, [filteredItems]);

  const openAddModal = () => {
    setEditingId(null);
    setFormSubjectId(selectedSubjectId);
    setFormUnit(selectedUnit === 0 ? 1 : selectedUnit);
    setFormMarks(marksFilter === '8' ? '8' : marksFilter === '16' ? '16' : '2');
    setFormQuestion('');
    setFormBtLevel('');
    setFormNotes('');
    setBulkMode(false);
    setShowAddModal(true);
  };

  const openEditModal = (item: QuestionBankItem) => {
    setEditingId(item.id);
    setFormSubjectId(item.subjectId);
    setFormUnit(item.unitNumber);
    setFormMarks(String(item.marks));
    setFormQuestion(item.question);
    setFormBtLevel(item.btLevel);
    setFormNotes(item.notes);
    setBulkMode(false);
    setShowAddModal(true);
  };

  const handleSaveForm = () => {
    const parsedMarks = Math.max(1, Math.round(Number(formMarks) || 2));
    if (!formQuestion.trim()) {
      onNotify('Enter a question first.');
      return;
    }
    if (!editingId && bulkMode) {
      const drafts = parseQuestionBankText(formQuestion, formSubjectId, formUnit, parsedMarks);
      if (drafts.length === 0) {
        onNotify('No questions found to add.');
        return;
      }
      onBulkAddQuestions(draftsToQuestionBankItems(drafts));
      setSelectedSubjectId(formSubjectId);
      setShowAddModal(false);
      onNotify(`Added ${drafts.length} questions.`);
      return;
    }
    onSaveQuestion(
      editingId,
      formSubjectId,
      formUnit,
      parsedMarks,
      formQuestion.trim(),
      formBtLevel.trim(),
      formNotes.trim()
    );
    setSelectedSubjectId(formSubjectId);
    setShowAddModal(false);
    onNotify(editingId ? 'Question updated.' : 'Question added.');
  };

  const openUploadModal = () => {
    setUploadSubjectId(selectedSubjectId);
    setUploadDefaultUnit(selectedUnit === 0 ? 1 : selectedUnit);
    setUploadDefaultMarks(marksFilter === '8' ? 8 : marksFilter === '16' ? 16 : 2);
    setUploadFilename('');
    setUploadDrafts([]);
    setUploadStatusMsg('');
    setPasteRawText('');
    setShowUploadModal(true);
  };

  const handleFileChosen = async (file: File | null) => {
    if (!file) return;
    setUploadFilename(file.name);
    setUploadBusy(true);
    setUploadStatusMsg('');
    setUploadDrafts([]);
    const lower = file.name.toLowerCase();

    try {
      if (lower.endsWith('.json')) {
        const text = await file.text();
        const drafts = parseQuestionBankJson(
          text,
          uploadSubjectId,
          uploadDefaultUnit,
          uploadDefaultMarks
        );
        setUploadDrafts(drafts);
        setUploadStatusMsg(`Parsed ${drafts.length} questions from JSON.`);
      } else if (lower.endsWith('.csv')) {
        const text = await file.text();
        const drafts = parseQuestionBankCsv(
          text,
          uploadSubjectId,
          uploadDefaultUnit,
          uploadDefaultMarks
        );
        setUploadDrafts(drafts);
        setUploadStatusMsg(`Parsed ${drafts.length} questions from CSV.`);
      } else if (lower.endsWith('.docx')) {
        const rawText = await extractTextFromDocxFile(file);
        const drafts = parseQuestionBankText(
          rawText,
          uploadSubjectId,
          uploadDefaultUnit,
          uploadDefaultMarks
        );
        setUploadDrafts(drafts);
        setUploadStatusMsg(
          drafts.length > 0
            ? `Extracted ${drafts.length} questions from DOCX.`
            : 'No questions detected automatically — check formatting or paste text below.'
        );
      } else if (lower.endsWith('.pdf') || file.type.startsWith('image/')) {
        setUploadStatusMsg('Uploading to AI parser to extract units, marks & equations...');
        const res = await parseQuestionBankViaBackend({
          backendUrl: data.backendUrl,
          appSecret: data.appSecret,
          file,
          defaultSubjectId: uploadSubjectId,
          defaultUnit: uploadDefaultUnit,
        });
        if (res.ok) {
          setUploadDrafts(res.drafts);
          setUploadStatusMsg(res.message);
        } else {
          setUploadStatusMsg(
            `${res.message} (Tip: DOCX, TXT, CSV, and JSON parse offline right in your browser.)`
          );
        }
      } else {
        const text = await file.text();
        const drafts = parseQuestionBankText(
          text,
          uploadSubjectId,
          uploadDefaultUnit,
          uploadDefaultMarks
        );
        setUploadDrafts(drafts);
        setUploadStatusMsg(`Parsed ${drafts.length} questions from text file.`);
      }
    } catch (err) {
      setUploadStatusMsg(err instanceof Error ? err.message : 'Could not parse this file.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleParsePastedText = () => {
    if (!pasteRawText.trim()) {
      setUploadStatusMsg('Paste your question bank text first.');
      return;
    }
    const drafts = parseQuestionBankText(
      pasteRawText,
      uploadSubjectId,
      uploadDefaultUnit,
      uploadDefaultMarks
    );
    setUploadDrafts(drafts);
    setUploadStatusMsg(`Detected ${drafts.length} questions from pasted text.`);
  };

  const handleConfirmImport = () => {
    if (uploadDrafts.length === 0) return;
    const normalized = uploadDrafts.map((d) => ({ ...d, subjectId: d.subjectId || uploadSubjectId }));
    onBulkAddQuestions(draftsToQuestionBankItems(normalized));
    setSelectedSubjectId(uploadSubjectId);
    setShowUploadModal(false);
    onNotify(`Imported ${normalized.length} questions into Question Bank.`);
  };

  const handleExportJson = () => {
    const scope = subjectItems.length > 0 ? subjectItems : items;
    const blob = new Blob([JSON.stringify(scope, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const subjName = subjectMap.get(selectedSubjectId)?.shortName ?? selectedSubjectId;
    a.download = `dawn-qb-${subjName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${scope.length} questions as JSON.`);
  };

  const activeSubject = subjectMap.get(selectedSubjectId);

  return (
    <>
      {/* Summary & Action Header */}
      <div className="card card-variant">
        <div className="section-header">
          <div>
            <h3 className="section-title">Question Bank Checklist</h3>
            <p className="section-subtitle">
              {activeSubject
                ? `${activeSubject.code} • ${activeSubject.name}`
                : 'Select a subject'}{' '}
              • {doneAll}/{totalAll} total checked across all subjects
            </p>
          </div>
          <div className="chip-row">
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              <Plus size={15} /> Add Question
            </button>
            <button type="button" className="btn" onClick={openUploadModal}>
              <Upload size={15} /> Upload QB
            </button>
            <button type="button" className="btn" onClick={handleExportJson} title="Export JSON">
              <Download size={15} /> Export
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const defaults = createDefaultQuestionBank();
                onRestoreBundled(defaults);
              }}
              title="Restore any missing bundled questions without losing progress"
            >
              <RotateCcw size={14} /> Restore Defaults
            </button>
          </div>
        </div>

        {/* Subject Selector Chips */}
        <div className="chip-row" style={{ marginTop: 10 }}>
          {selectableSubjects.map((s) => {
            const sItems = items.filter((q) => q.subjectId === s.id);
            const sDone = sItems.filter((q) => q.isCompleted).length;
            return (
              <button
                key={s.id}
                type="button"
                className={`chip ${selectedSubjectId === s.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedSubjectId(s.id);
                  setSelectedUnit(0);
                  setMarksFilter('ALL');
                }}
              >
                {s.shortName}
                <span style={{ opacity: 0.7, marginLeft: 5, fontSize: '0.74rem' }}>
                  {sDone}/{sItems.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.82rem',
              marginBottom: 6,
            }}
          >
            <span>
              <strong>{subjDone}</strong> of <strong>{subjTotal}</strong> completed
            </span>
            <span style={{ color: 'var(--text-muted)' }}>{subjPct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${subjPct}%` }} />
          </div>
        </div>

        {/* 2M / 8M / 16M Breakdown Pills */}
        <div className="chip-row" style={{ marginTop: 10 }}>
          <button
            type="button"
            className={`chip ${marksFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setMarksFilter('ALL')}
          >
            All Marks ({marksSummary.m2.total + marksSummary.m8.total + marksSummary.m16.total + marksSummary.other.total})
          </button>
          <button
            type="button"
            className={`chip ${marksFilter === '2' ? 'active' : ''}`}
            onClick={() => setMarksFilter('2')}
          >
            2M: {marksSummary.m2.done}/{marksSummary.m2.total}
          </button>
          <button
            type="button"
            className={`chip ${marksFilter === '8' ? 'active' : ''}`}
            onClick={() => setMarksFilter('8')}
          >
            8M: {marksSummary.m8.done}/{marksSummary.m8.total}
          </button>
          <button
            type="button"
            className={`chip ${marksFilter === '16' ? 'active' : ''}`}
            onClick={() => setMarksFilter('16')}
          >
            16M: {marksSummary.m16.done}/{marksSummary.m16.total}
          </button>
          {hasOtherMarks && (
            <button
              type="button"
              className={`chip ${marksFilter === 'OTHER' ? 'active' : ''}`}
              onClick={() => setMarksFilter('OTHER')}
            >
              Other: {marksSummary.other.done}/{marksSummary.other.total}
            </button>
          )}
        </div>
      </div>

      {/* Unit Tabs + Search + Status Filter */}
      <div className="card">
        <div className="chip-row">
          <button
            type="button"
            className={`chip ${selectedUnit === 0 ? 'active' : ''}`}
            onClick={() => setSelectedUnit(0)}
          >
            All 5 Units ({subjDone}/{subjTotal})
          </button>
          {[1, 2, 3, 4, 5].map((u) => (
            <button
              key={u}
              type="button"
              className={`chip ${selectedUnit === u ? 'active' : ''}`}
              onClick={() => setSelectedUnit(u)}
            >
              Unit {u} ({unitCounts[u].done}/{unitCounts[u].total})
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            alignItems: 'center',
            marginTop: 12,
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                opacity: 0.55,
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 36, width: '100%' }}
              placeholder="Search questions, topics, BT level..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chip-row">
            {(['ALL', 'PENDING', 'DONE'] as StatusFilter[]).map((st) => (
              <button
                key={st}
                type="button"
                className={`chip ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'All' : st === 'PENDING' ? 'Pending' : 'Done'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped Question Checklists */}
      {groupedByUnit.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>No questions match this filter</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            {selectedUnit !== 0 && unitCounts[selectedUnit].total === 0
              ? `Unit ${selectedUnit} has no questions yet for ${activeSubject?.shortName ?? 'this subject'}. Add them manually or upload a question bank file.`
              : 'Try clearing your search or switching unit/marks filters.'}
          </div>
          <div className="chip-row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              <Plus size={15} /> Add Question
            </button>
            <button type="button" className="btn" onClick={openUploadModal}>
              <Upload size={15} /> Upload QB
            </button>
          </div>
        </div>
      ) : (
        groupedByUnit.map(({ unitNumber, sections }) => {
          const uTotal = unitCounts[unitNumber]?.total ?? 0;
          const uDone = unitCounts[unitNumber]?.done ?? 0;
          const uPct = uTotal === 0 ? 0 : Math.round((uDone * 100) / uTotal);
          return (
            <div key={unitNumber} className="card">
              <div className="section-header" style={{ marginBottom: 10 }}>
                <div>
                  <h4 className="section-title" style={{ margin: 0 }}>
                    Unit {unitNumber}
                  </h4>
                  <p className="section-subtitle">
                    {uDone}/{uTotal} checked ({uPct}%)
                  </p>
                </div>
                <span className="pill">{uPct}%</span>
              </div>
              <div className="progress-track" style={{ marginBottom: 14 }}>
                <div className="progress-fill" style={{ width: `${uPct}%` }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {sections.map(({ marks, questions }) => {
                  const secDone = questions.filter((q) => q.isCompleted).length;
                  return (
                    <div key={`${unitNumber}_${marks}`}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 8,
                          paddingBottom: 4,
                          borderBottom: '1px solid var(--outline)',
                        }}
                      >
                        <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                          {marksBucketLabel(marks)}
                        </span>
                        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {secDone}/{questions.length} done
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {questions.map((item, idx) => (
                          <div
                            key={item.id}
                            className="list-row"
                            style={{
                              alignItems: 'flex-start',
                              gap: 10,
                              padding: '10px 12px',
                              borderRadius: 'var(--radius-sm)',
                              background: item.isCompleted
                                ? 'var(--surface-variant)'
                                : 'var(--surface)',
                              border: '1px solid var(--outline)',
                              cursor: 'pointer',
                              opacity: item.isCompleted ? 0.65 : 1,
                            }}
                            onClick={() => onToggleQuestion(item.id)}
                          >
                            <button
                              type="button"
                              aria-label={item.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                padding: 0,
                                marginTop: 2,
                                cursor: 'pointer',
                                color: item.isCompleted ? 'var(--accent)' : 'var(--text-muted)',
                                flexShrink: 0,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleQuestion(item.id);
                              }}
                            >
                              {item.isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                            </button>

                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: '0.9rem',
                                  lineHeight: 1.48,
                                  whiteSpace: 'pre-wrap',
                                  textDecoration: item.isCompleted ? 'line-through' : 'none',
                                }}
                              >
                                <span style={{ color: 'var(--text-muted)', marginRight: 6, fontSize: '0.8rem' }}>
                                  {idx + 1}.
                                </span>
                                {item.question}
                              </div>
                              <div className="chip-row" style={{ marginTop: 6, gap: 6 }}>
                                <span className="pill" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                                  {item.marks}M
                                </span>
                                {item.btLevel && (
                                  <span
                                    className="pill"
                                    style={{ fontSize: '0.7rem', padding: '2px 8px', opacity: 0.8 }}
                                  >
                                    {item.btLevel}
                                  </span>
                                )}
                                {item.notes && (
                                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                                    • {item.notes}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div
                              style={{ display: 'flex', gap: 4, flexShrink: 0 }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="btn"
                                style={{ padding: '5px 7px' }}
                                title="Edit question"
                                onClick={() => openEditModal(item)}
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                className="btn"
                                style={{ padding: '5px 7px' }}
                                title="Delete question"
                                onClick={() => onDeleteQuestion(item.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}

      {/* ADD / EDIT QUESTION MODAL */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>
              {editingId ? 'Edit Question' : bulkMode ? 'Bulk Add Questions' : 'Add Question'}
            </h3>

            {!editingId && (
              <div className="chip-row" style={{ marginBottom: 12 }}>
                <button
                  type="button"
                  className={`chip ${!bulkMode ? 'active' : ''}`}
                  onClick={() => setBulkMode(false)}
                >
                  Single Question
                </button>
                <button
                  type="button"
                  className={`chip ${bulkMode ? 'active' : ''}`}
                  onClick={() => setBulkMode(true)}
                >
                  Bulk Paste (One per line)
                </button>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem' }}>
                Subject
                <select
                  className="input"
                  value={formSubjectId}
                  onChange={(e) => setFormSubjectId(e.target.value)}
                >
                  {selectableSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortName} ({s.code})
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem' }}>
                Unit (1–5)
                <select
                  className="input"
                  value={formUnit}
                  onChange={(e) => setFormUnit(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((u) => (
                    <option key={u} value={u}>
                      Unit {u}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: '0.82rem', marginBottom: 6 }}>Marks</div>
              <div className="chip-row">
                {['2', '8', '16', '6', '10'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`chip ${formMarks === m ? 'active' : ''}`}
                    onClick={() => setFormMarks(m)}
                  >
                    {m}M
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={100}
                  className="input"
                  style={{ width: 80 }}
                  value={formMarks}
                  onChange={(e) => setFormMarks(e.target.value)}
                  placeholder="Marks"
                />
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem', marginBottom: 10 }}>
              {bulkMode ? 'Paste questions (supports Unit/Part-A/B/C headings too)' : 'Question Text'}
              <textarea
                className="input"
                rows={bulkMode ? 7 : 4}
                placeholder={
                  bulkMode
                    ? '1. What is a pointer?\n2. Explain call by value and call by reference.'
                    : 'Enter the question...'
                }
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
              />
            </label>

            {!bulkMode && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem' }}>
                  BT / CO Level (optional)
                  <input
                    className="input"
                    placeholder="e.g. L2, CO3 L4"
                    value={formBtLevel}
                    onChange={(e) => setFormBtLevel(e.target.value)}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem' }}>
                  Personal Note (optional)
                  <input
                    className="input"
                    placeholder="e.g. Important for CIA"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                  />
                </label>
              </div>
            )}

            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSaveForm}>
                {editingId ? 'Save Changes' : bulkMode ? 'Add Questions' : 'Add Question'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD / IMPORT QUESTION BANK MODAL */}
      {showUploadModal && (
        <div className="modal-backdrop" onClick={() => setShowUploadModal(false)}>
          <div
            className="modal-panel"
            style={{ maxWidth: 640, maxHeight: '86vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0 }}>Upload / Import Question Bank</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 0 }}>
              Supports <strong>.docx, .txt, .md, .csv, .json</strong> offline right in the browser, and{' '}
              <strong>.pdf / images</strong> via your Dawn AI backend.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 12 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem' }}>
                Subject
                <select
                  className="input"
                  value={uploadSubjectId}
                  onChange={(e) => setUploadSubjectId(e.target.value)}
                >
                  {selectableSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortName}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem' }}>
                Default Unit
                <select
                  className="input"
                  value={uploadDefaultUnit}
                  onChange={(e) => setUploadDefaultUnit(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((u) => (
                    <option key={u} value={u}>
                      Unit {u}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem' }}>
                Default Marks
                <select
                  className="input"
                  value={uploadDefaultMarks}
                  onChange={(e) => setUploadDefaultMarks(Number(e.target.value))}
                >
                  <option value={2}>2 Marks</option>
                  <option value={8}>8 Marks</option>
                  <option value={16}>16 Marks</option>
                </select>
              </label>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.pdf,.txt,.md,.csv,.json,image/*"
              style={{ display: 'none' }}
              onChange={(e) => void handleFileChosen(e.target.files?.[0] ?? null)}
            />

            <div className="chip-row" style={{ marginBottom: 12 }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={uploadBusy}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} /> {uploadBusy ? 'Parsing...' : 'Choose File (.docx / .pdf / .csv / .json / .txt)'}
              </button>
              {uploadFilename && (
                <span className="pill" style={{ fontSize: '0.76rem' }}>
                  {uploadFilename}
                </span>
              )}
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', marginBottom: 8 }}>
              Or paste question bank text directly (auto-detects Unit 1–5 & 2/8/16 Marks headings)
              <textarea
                className="input"
                rows={4}
                placeholder={'UNIT-IV\nPART-A 2 Marks\n1. Define ...\nPART-B 8 Marks\n1. Explain ...'}
                value={pasteRawText}
                onChange={(e) => setPasteRawText(e.target.value)}
              />
            </label>
            <div className="chip-row" style={{ marginBottom: 12 }}>
              <button type="button" className="btn" onClick={handleParsePastedText}>
                <Sparkles size={14} /> Parse Pasted Text
              </button>
            </div>

            {uploadStatusMsg && (
              <div
                style={{
                  fontSize: '0.82rem',
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: 'var(--surface)',
                  border: '1px solid var(--outline)',
                  marginBottom: 12,
                }}
              >
                {uploadStatusMsg}
              </div>
            )}

            {uploadDrafts.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 8 }}>
                  Preview ({uploadDrafts.length} questions)
                </div>
                <div
                  style={{
                    maxHeight: 220,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    paddingRight: 4,
                  }}
                >
                  {uploadDrafts.slice(0, 60).map((d, idx) => (
                    <div
                      key={`${idx}_${d.question.slice(0, 12)}`}
                      style={{
                        fontSize: '0.8rem',
                        padding: '7px 10px',
                        borderRadius: 10,
                        background: 'var(--surface)',
                        border: '1px solid var(--outline)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <span style={{ flex: 1, whiteSpace: 'pre-wrap' }}>
                        <strong style={{ marginRight: 6 }}>
                          U{d.unitNumber} • {d.marks}M
                        </strong>
                        {d.question}
                      </span>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '2px 6px', alignSelf: 'flex-start' }}
                        onClick={() =>
                          setUploadDrafts((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  {uploadDrafts.length > 60 && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                      …and {uploadDrafts.length - 60} more questions ready to import.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowUploadModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={uploadDrafts.length === 0 || uploadBusy}
                onClick={handleConfirmImport}
              >
                Import {uploadDrafts.length} Questions
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
