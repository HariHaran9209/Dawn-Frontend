import type { DayOrderConfig, ExamGapDay, ExamType, SubjectInfo } from '../types/planner.ts';
import { addDaysIso, isWeekendDay, parseIsoDate } from './dayOrderEngine.ts';

export interface ParsedExamDraft {
  id: string;
  subjectId: string;
  customSubjectName: string;
  title: string;
  examType: ExamType;
  dateIso: string;
  startTime: string;
  endTime: string;
  hall: string;
  seat: string;
}

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function toIsoDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const fullYear = year < 100 ? 2000 + year : year;
  const d = new Date(fullYear, month - 1, day);
  if (
    d.getFullYear() !== fullYear ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }
  return `${fullYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function extractDateIsoFromLine(line: string, fallbackYear = new Date().getFullYear()): string | null {
  const isoMatch = /\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(line);
  if (isoMatch) {
    return toIsoDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  const dmyMatch = /\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/.exec(line);
  if (dmyMatch) {
    return toIsoDate(Number(dmyMatch[3]), Number(dmyMatch[2]), Number(dmyMatch[1]));
  }

  const dMonMatch = /\b(\d{1,2})\s+([a-zA-Z]{3,9})(?:\s*,?\s*(20\d{2}))?\b/.exec(line);
  if (dMonMatch) {
    const mon = MONTHS[dMonMatch[2].toLowerCase()];
    if (mon) {
      return toIsoDate(Number(dMonMatch[3] || fallbackYear), mon, Number(dMonMatch[1]));
    }
  }

  const monDMatch = /\b([a-zA-Z]{3,9})\s+(\d{1,2})(?:\s*,?\s*(20\d{2}))?\b/.exec(line);
  if (monDMatch) {
    const mon = MONTHS[monDMatch[1].toLowerCase()];
    if (mon) {
      return toIsoDate(Number(monDMatch[3] || fallbackYear), mon, Number(monDMatch[2]));
    }
  }

  return null;
}

function to24h(hourStr: string, minStr: string, meridiem?: string): string {
  let h = Number(hourStr);
  const m = Number(minStr || '0');
  const mer = meridiem?.toUpperCase();
  if (mer === 'PM' && h < 12) h += 12;
  if (mer === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function extractTimeRangeFromLine(
  line: string,
  defaultExamType: ExamType
): { startTime: string; endTime: string } {
  const rangeMatch =
    /\b(\d{1,2})[:.](\d{2})\s*(AM|PM)?\s*(?:-|–|to)\s*(\d{1,2})[:.](\d{2})\s*(AM|PM)?\b/i.exec(line);
  if (rangeMatch) {
    const endMer = rangeMatch[6] || rangeMatch[3];
    let startMer = rangeMatch[3];
    if (!startMer && endMer) {
      const sh = Number(rangeMatch[1]);
      const eh = Number(rangeMatch[4]);
      startMer = sh <= eh ? endMer : 'AM';
    }
    return {
      startTime: to24h(rangeMatch[1], rangeMatch[2], startMer),
      endTime: to24h(rangeMatch[4], rangeMatch[5], endMer),
    };
  }

  if (/\bAN\b|\bAFTERNOON\b/i.test(line)) {
    return { startTime: '13:30', endTime: '16:30' };
  }
  if (/\bFN\b|\bFORENOON\b/i.test(line)) {
    return { startTime: '09:30', endTime: '12:30' };
  }

  if (defaultExamType === 'SEMESTER') {
    return { startTime: '10:00', endTime: '13:00' };
  }
  return { startTime: '09:30', endTime: '11:00' };
}

export function detectExamTypeFromText(text: string, fallback: ExamType = 'CIA_1'): ExamType {
  if (/cia[\s-]*1/i.test(text)) return 'CIA_1';
  if (/cia[\s-]*2/i.test(text)) return 'CIA_2';
  if (/cia[\s-]*3|model/i.test(text)) return 'MODEL';
  if (/sem(ester)?|end\s*sem/i.test(text)) return 'SEMESTER';
  if (/practical|lab\s*exam/i.test(text)) return 'LAB';
  return fallback;
}

export function matchSubjectFromText(
  line: string,
  subjects: SubjectInfo[]
): SubjectInfo | null {
  const normalized = line.toLowerCase().replace(/\s+/g, ' ');

  for (const subj of subjects) {
    const codes = subj.code
      .split('/')
      .map((c) => c.trim().toLowerCase())
      .filter((c) => c.length >= 3);
    if (codes.some((c) => normalized.includes(c))) {
      return subj;
    }
  }

  for (const subj of subjects) {
    const shortClean = subj.shortName.toLowerCase();
    if (shortClean.length >= 2 && normalized.includes(shortClean)) {
      return subj;
    }
    if (subj.id === 'progc' && (/\bc\s+prog/i.test(line) || /programming\s+in\s+c/i.test(line))) {
      return subj;
    }
    if (subj.id === 'mc' && /matrices|calculus/i.test(line)) {
      return subj;
    }
    if (subj.id === 'pfi' && /physics/i.test(line)) {
      return subj;
    }
    if (subj.id === 'eg' && /graphics/i.test(line)) {
      return subj;
    }
    if (subj.id === 'csei' && /communication/i.test(line)) {
      return subj;
    }
    if (subj.id === 'tamil' && /tamil|தமிழர்/i.test(line)) {
      return subj;
    }
  }

  return null;
}

export function parseExamTimetableText(
  rawText: string,
  subjects: SubjectInfo[],
  defaultExamType: ExamType = 'CIA_1'
): ParsedExamDraft[] {
  const detectedGlobalType = detectExamTypeFromText(rawText, defaultExamType);
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const results: ParsedExamDraft[] = [];
  let idx = 0;

  for (const line of lines) {
    const dateIso = extractDateIsoFromLine(line);
    if (!dateIso) continue;

    const lineExamType = detectExamTypeFromText(line, detectedGlobalType);
    const { startTime, endTime } = extractTimeRangeFromLine(line, lineExamType);
    const matchedSubject = matchSubjectFromText(line, subjects);

    const cleanedSubject = line
      .replace(/\b20\d{2}[-/.]\d{1,2}[-/.]\d{1,2}\b/g, '')
      .replace(/\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b/g, '')
      .replace(/\b\d{1,2}[:.]\d{2}\s*(AM|PM)?\s*(?:-|–|to)\s*\d{1,2}[:.]\d{2}\s*(AM|PM)?\b/gi, '')
      .replace(/\b(FN|AN|FORENOON|AFTERNOON)\b/gi, '')
      .replace(/[|,]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    results.push({
      id: `draft_${Date.now()}_${idx++}`,
      subjectId: matchedSubject?.id ?? '',
      customSubjectName: matchedSubject ? '' : cleanedSubject || 'Exam Paper',
      title: matchedSubject ? matchedSubject.name : cleanedSubject || 'Scheduled Exam',
      examType: lineExamType,
      dateIso,
      startTime,
      endTime,
      hall: '',
      seat: '',
    });
  }

  return results;
}

/**
 * Detects working-day gaps strictly between sorted exam dates and defaults each gap
 * to a Coaching Class for the upcoming exam's subject.
 */
export function detectExamGaps(
  drafts: { dateIso: string; subjectId: string; customSubjectName?: string; title?: string }[],
  config: DayOrderConfig,
  subjects: SubjectInfo[] = []
): ExamGapDay[] {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const validSorted = drafts
    .filter((d) => Boolean(parseIsoDate(d.dateIso)))
    .slice()
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

  if (validSorted.length < 2) return [];

  const examDateSet = new Set(validSorted.map((d) => d.dateIso));
  const gaps: ExamGapDay[] = [];

  for (let i = 0; i < validSorted.length - 1; i += 1) {
    const current = validSorted[i];
    const nextExam = validSorted[i + 1];
    let cursor = addDaysIso(current.dateIso, 1);
    let safety = 0;
    while (cursor < nextExam.dateIso && safety < 60) {
      safety += 1;
      if (!examDateSet.has(cursor) && !isWeekendDay(cursor, config)) {
        const subj = subjectMap.get(nextExam.subjectId);
        const coachingSubjectName =
          nextExam.customSubjectName?.trim() ||
          subj?.name ||
          nextExam.title?.trim() ||
          nextExam.subjectId ||
          'Next Exam Subject';

        gaps.push({
          dateIso: cursor,
          mode: 'COACHING_CLASS',
          coachingSubjectId: nextExam.subjectId,
          coachingSubjectName,
        });
      }
      cursor = addDaysIso(cursor, 1);
    }
  }

  return gaps;
}
