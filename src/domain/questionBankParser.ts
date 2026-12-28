import type { QuestionBankItem } from '../types/planner.ts';
import { resolveBackendBaseUrl } from '../data/storage.ts';

export interface ParsedQuestionDraft {
  subjectId: string;
  unitNumber: number;
  marks: number;
  question: string;
  btLevel: string;
}

const ROMAN_UNITS: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
};

function parseUnitHeading(line: string): number | null {
  const m = line.match(/\b(?:UNIT|MODULE)\s*[-–:\s]*([1-5]|III|II|IV|V|I)\b/i);
  if (!m) return null;
  const tok = m[1].toUpperCase();
  if (tok in ROMAN_UNITS) return ROMAN_UNITS[tok];
  const n = Number(tok);
  return n >= 1 && n <= 5 ? n : null;
}

function parseMarksHeading(line: string): number | null {
  const up = line.toUpperCase();
  if (/\b2\s*-?\s*MARKS?\b/.test(up) || /\bPART\s*[-–\s]*A\b/.test(up)) return 2;
  if (/\b8\s*-?\s*MARKS?\b/.test(up) || /\bPART\s*[-–\s]*B\b/.test(up)) return 8;
  if (/\b16\s*-?\s*MARKS?\b/.test(up) || /\bPART\s*[-–\s]*C\b/.test(up)) return 16;
  const custom = up.match(/^(\d{1,2})\s*-?\s*MARKS?\s*(?:QUESTIONS?)?$/);
  if (custom) {
    const m = Number(custom[1]);
    if (m >= 1 && m <= 50) return m;
  }
  return null;
}

function extractBtAndClean(line: string): { text: string; btLevel: string } {
  const btMatch = line.match(/\(?((?:CO\d+\s*[/\s]*)?L[1-6])\)?/i);
  const btLevel = btMatch ? btMatch[1].replace(/\s+/g, ' ').toUpperCase() : '';
  const text = line
    .replace(/\(?CO\d+\s*[/\s]*L[1-6]\)?/gi, '')
    .replace(/^\d+[.)]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { text, btLevel };
}

function isTamilLine(line: string): boolean {
  return /[\u0B80-\u0BFF]/.test(line);
}

/**
 * Parses plain text / markdown / DOCX-extracted lines into QuestionBankItem drafts.
 * Detects Unit/Module headings (1..5), Part-A/B/C & 2/8/16-mark headings,
 * and pairs Tamil + English lines cleanly.
 */
export function parseQuestionBankText(
  rawText: string,
  defaultSubjectId: string,
  defaultUnit = 1,
  defaultMarks = 2
): ParsedQuestionDraft[] {
  const lines = rawText
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const drafts: ParsedQuestionDraft[] = [];
  let currentUnit = Math.min(5, Math.max(1, defaultUnit));
  let currentMarks = Math.max(1, defaultMarks);
  let pendingTamil = '';
  let pendingBt = '';

  const flushTamil = () => {
    if (pendingTamil) {
      drafts.push({
        subjectId: defaultSubjectId,
        unitNumber: currentUnit,
        marks: currentMarks,
        question: pendingTamil,
        btLevel: pendingBt,
      });
      pendingTamil = '';
      pendingBt = '';
    }
  };

  for (const line of lines) {
    // Skip obvious headers
    if (
      /^(question bank|subject code|module-wise questions|paavai|department of|course code|sem\s*\/\s*year|programme:|bt level:|q\.?no\.?|s\.?no)/i.test(
        line
      )
    ) {
      continue;
    }

    const u = parseUnitHeading(line);
    if (u !== null && line.length < 80) {
      flushTamil();
      currentUnit = u;
      continue;
    }

    const mk = parseMarksHeading(line);
    if (mk !== null && line.length < 48) {
      flushTamil();
      currentMarks = mk;
      continue;
    }

    // Inline tab/pipe format: "unit | marks | question" or "marks | question"
    if (line.includes('|')) {
      const parts = line.split('|').map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 3 && /^[1-5]$/.test(parts[0]) && /^\d{1,2}$/.test(parts[1])) {
        flushTamil();
        const { text, btLevel } = extractBtAndClean(parts.slice(2).join(' '));
        if (text) {
          drafts.push({
            subjectId: defaultSubjectId,
            unitNumber: Number(parts[0]),
            marks: Number(parts[1]),
            question: text,
            btLevel,
          });
        }
        continue;
      }
      if (parts.length >= 2 && /^\d{1,2}$/.test(parts[0])) {
        flushTamil();
        const { text, btLevel } = extractBtAndClean(parts.slice(1).join(' '));
        if (text) {
          drafts.push({
            subjectId: defaultSubjectId,
            unitNumber: currentUnit,
            marks: Number(parts[0]),
            question: text,
            btLevel,
          });
        }
        continue;
      }
    }

    const { text, btLevel } = extractBtAndClean(line);
    if (!text || text.length < 3) continue;

    if (isTamilLine(text)) {
      if (pendingTamil) flushTamil();
      pendingTamil = text;
      pendingBt = btLevel;
      continue;
    }

    if (pendingTamil) {
      drafts.push({
        subjectId: defaultSubjectId,
        unitNumber: currentUnit,
        marks: currentMarks,
        question: `${pendingTamil}\n${text}`,
        btLevel: pendingBt || btLevel,
      });
      pendingTamil = '';
      pendingBt = '';
    } else {
      drafts.push({
        subjectId: defaultSubjectId,
        unitNumber: currentUnit,
        marks: currentMarks,
        question: text,
        btLevel,
      });
    }
  }
  flushTamil();
  return drafts;
}

/**
 * Parses CSV lines (supports columns: subjectId, unitNumber, marks, question, btLevel OR unit, marks, question).
 */
export function parseQuestionBankCsv(
  rawCsv: string,
  defaultSubjectId: string,
  defaultUnit = 1,
  defaultMarks = 2
): ParsedQuestionDraft[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < rawCsv.length; i += 1) {
    const ch = rawCsv[i];
    const next = rawCsv[i + 1];
    if (ch === '"' && inQuotes && next === '"') {
      cell += '"';
      i += 1;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  if (rows.length === 0) return [];

  const header = rows[0].map((c) => c.toLowerCase());
  const hasHeader = header.some((h) => h.includes('question') || h.includes('unit') || h.includes('mark'));
  const startIdx = hasHeader ? 1 : 0;

  const findCol = (...keys: string[]) =>
    hasHeader ? header.findIndex((h) => keys.some((k) => h.includes(k))) : -1;

  const subjCol = findCol('subject');
  const unitCol = findCol('unit', 'module');
  const marksCol = findCol('mark');
  const qCol = findCol('question', 'text');
  const btCol = findCol('bt', 'level', 'co');

  const out: ParsedQuestionDraft[] = [];
  for (let i = startIdx; i < rows.length; i += 1) {
    const r = rows[i];
    if (hasHeader && qCol >= 0) {
      const q = (r[qCol] ?? '').trim();
      if (!q) continue;
      const unitNum = Math.min(5, Math.max(1, Number(r[unitCol]) || defaultUnit));
      const marks = Math.max(1, Math.round(Number(r[marksCol]) || defaultMarks));
      const subjectId = (subjCol >= 0 && r[subjCol]?.trim()) || defaultSubjectId;
      const btLevel = (btCol >= 0 && r[btCol]?.trim()) || '';
      out.push({ subjectId, unitNumber: unitNum, marks, question: q, btLevel });
    } else if (r.length >= 3 && /^[1-5]$/.test(r[0]) && /^\d{1,2}$/.test(r[1])) {
      out.push({
        subjectId: defaultSubjectId,
        unitNumber: Number(r[0]),
        marks: Number(r[1]),
        question: r.slice(2).join(', ').trim(),
        btLevel: '',
      });
    } else if (r.length >= 1 && r[0].trim()) {
      out.push({
        subjectId: defaultSubjectId,
        unitNumber: defaultUnit,
        marks: defaultMarks,
        question: r[0].trim(),
        btLevel: '',
      });
    }
  }
  return out;
}

/**
 * Parses JSON question bank upload (either array of items or { questions: [...] }).
 */
export function parseQuestionBankJson(
  rawJson: string,
  defaultSubjectId: string,
  defaultUnit = 1,
  defaultMarks = 2
): ParsedQuestionDraft[] {
  const parsed = JSON.parse(rawJson) as unknown;
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray((parsed as { questions?: unknown[] })?.questions)
      ? (parsed as { questions: unknown[] }).questions
      : Array.isArray((parsed as { items?: unknown[] })?.items)
        ? (parsed as { items: unknown[] }).items
        : [];
  const drafts: ParsedQuestionDraft[] = [];
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const q = String(obj.question ?? obj.text ?? '').trim();
    if (!q) continue;
    drafts.push({
      subjectId: String(obj.subjectId ?? '').trim() || defaultSubjectId,
      unitNumber: Math.min(5, Math.max(1, Number(obj.unitNumber ?? obj.unit) || defaultUnit)),
      marks: Math.max(1, Math.round(Number(obj.marks ?? obj.mark) || defaultMarks)),
      question: q,
      btLevel: typeof obj.btLevel === 'string' ? obj.btLevel.trim() : '',
    });
  }
  return drafts;
}

/**
 * Pure-browser .docx paragraph text extractor (reads word/document.xml from ZIP via DecompressionStream).
 * Zero external dependencies required.
 */
export async function extractTextFromDocxFile(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);

  // Locate End of Central Directory record (signature 0x06054b50)
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('Invalid DOCX archive (missing ZIP directory).');
  }

  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const decoder = new TextDecoder('utf-8');

  let pos = cdOffset;
  let xmlText = '';

  for (let i = 0; i < totalEntries; i += 1) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (name !== 'word/document.xml') continue;
    const lNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    const compressed = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 0) {
      xmlText = decoder.decode(compressed);
    } else if (method === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('This browser does not support DOCX decompression. Upload PDF, TXT, CSV, or JSON.');
      }
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      void writer.write(compressed);
      void writer.close();
      const rawBuf = await new Response(ds.readable).arrayBuffer();
      xmlText = decoder.decode(rawBuf);
    } else {
      throw new Error(`Unsupported DOCX compression method (${method}).`);
    }
    break;
  }

  if (!xmlText) {
    throw new Error('Could not find word/document.xml inside this DOCX file.');
  }

  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const paragraphs = Array.from(doc.getElementsByTagNameNS('*', 'p'));
  const lines: string[] = [];
  for (const p of paragraphs) {
    const tNodes = Array.from(p.getElementsByTagNameNS('*', 't'));
    const text = tNodes.map((n) => n.textContent ?? '').join('').trim();
    if (text) lines.push(text);
  }
  return lines.join('\n');
}

/**
 * Sends a PDF/image file (or raw text) to the Dawn backend Gemini parser for structured extraction.
 */
export async function parseQuestionBankViaBackend(params: {
  backendUrl: string;
  appSecret: string;
  file?: File;
  rawText?: string;
  defaultSubjectId: string;
  defaultUnit: number;
}): Promise<{ ok: boolean; drafts: ParsedQuestionDraft[]; message: string }> {
  const baseUrl = resolveBackendBaseUrl(params.backendUrl);
  if (!baseUrl) {
    return { ok: false, drafts: [], message: 'Configure your Backend URL in Settings first.' };
  }

  let fileBase64 = '';
  let mimeType = 'application/pdf';
  if (params.file) {
    mimeType = params.file.type || (params.file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
    fileBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(params.file!);
    });
  }

  try {
    const res = await fetch(`${baseUrl}/question-bank/parse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-app-secret': params.appSecret.trim(),
      },
      body: JSON.stringify({
        fileBase64,
        mimeType,
        rawText: params.rawText ?? '',
        defaultSubjectId: params.defaultSubjectId,
        defaultUnit: params.defaultUnit,
      }),
    });
    const raw = (await res.json()) as {
      error?: string;
      questions?: Array<{ unitNumber: number; marks: number; btLevel?: string; question: string }>;
    };
    if (!res.ok) {
      return { ok: false, drafts: [], message: raw.error ?? `Parse failed (${res.status})` };
    }
    const drafts: ParsedQuestionDraft[] = (raw.questions ?? []).map((q) => ({
      subjectId: params.defaultSubjectId,
      unitNumber: Math.min(5, Math.max(1, Number(q.unitNumber) || params.defaultUnit)),
      marks: Math.max(1, Math.round(Number(q.marks) || 2)),
      question: String(q.question ?? '').trim(),
      btLevel: String(q.btLevel ?? '').trim(),
    }));
    return {
      ok: true,
      drafts: drafts.filter((d) => d.question.length > 0),
      message: `Extracted ${drafts.length} questions using AI.`,
    };
  } catch (err) {
    return {
      ok: false,
      drafts: [],
      message: err instanceof Error ? err.message : 'Network error calling backend parser.',
    };
  }
}

export function draftsToQuestionBankItems(drafts: ParsedQuestionDraft[]): QuestionBankItem[] {
  const now = Date.now();
  return drafts.map((d, idx) => ({
    id: `qb_imp_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    subjectId: d.subjectId,
    unitNumber: Math.min(5, Math.max(1, Math.round(d.unitNumber) || 1)),
    marks: Math.max(1, Math.round(d.marks) || 2),
    question: d.question.trim(),
    btLevel: d.btLevel.trim(),
    isCompleted: false,
    notes: '',
    createdAtEpochMillis: now + idx,
    updatedAtEpochMillis: now + idx,
  }));
}
