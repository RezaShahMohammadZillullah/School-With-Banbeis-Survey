import type { SchoolBranding, ExamMark, CharacterTraits } from '../types/school';

export const formatBdt = (amount: number): string => {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  return `${sign}৳${Math.abs(safe).toLocaleString('en-US')}`;
};

export const uid = (prefix = 'id'): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const todayIso = (): string => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const calcBdGrade = (marks: number, total: number): { letter: string; gpa: number } => {
  const pct = total > 0 ? (marks / total) * 100 : 0;
  if (pct >= 80) return { letter: 'A+', gpa: 5.0 };
  if (pct >= 70) return { letter: 'A', gpa: 4.0 };
  if (pct >= 60) return { letter: 'A-', gpa: 3.5 };
  if (pct >= 50) return { letter: 'B', gpa: 3.0 };
  if (pct >= 40) return { letter: 'C', gpa: 2.0 };
  if (pct >= 33) return { letter: 'D', gpa: 1.0 };
  return { letter: 'F', gpa: 0.0 };
};

export const calcStudentExamTotal = (
  marks: ExamMark[],
  examId: string,
  studentId: string
): { total: number; count: number } => {
  const rows = marks.filter((m) => m.examId === examId && m.studentId === studentId);
  return {
    total: rows.reduce((sum, r) => sum + r.marks, 0),
    count: rows.length,
  };
};

export const calcCharacterAvg = (traits: CharacterTraits): number => {
  const vals = Object.values(traits);
  if (vals.length === 0) return 0;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
};

export const applyBrandTheme = (branding: SchoolBranding): void => {
  const hex = /^#[0-9a-fA-F]{6}$/.test(branding.brandColor) ? branding.brandColor : '#0F5132';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  document.documentElement.style.setProperty('--brand', hex);
  document.documentElement.style.setProperty('--brand-soft', `rgba(${r}, ${g}, ${b}, 0.08)`);
  document.documentElement.style.setProperty('--brand-border', `rgba(${r}, ${g}, ${b}, 0.25)`);
};

export const downloadCsv = (filename: string, headers: string[], rows: Array<Array<string | number>>): void => {
  const esc = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const TRAIT_LABELS: Array<{ key: keyof CharacterTraits; en: string; bn: string }> = [
  { key: 'honesty', en: 'Honesty', bn: 'সততা' },
  { key: 'discipline', en: 'Discipline', bn: 'শৃঙ্খলা' },
  { key: 'respect', en: 'Respect & Adab', bn: 'সম্মান ও আদব' },
  { key: 'cleanliness', en: 'Cleanliness', bn: 'পরিচ্ছন্নতা' },
  { key: 'teamwork', en: 'Teamwork', bn: 'দলগত কাজ' },
  { key: 'leadership', en: 'Leadership', bn: 'নেতৃত্ব' },
  { key: 'punctuality', en: 'Punctuality', bn: 'সময়ানুবর্তিতা' },
  { key: 'empathy', en: 'Empathy', bn: 'সহমর্মিতা' },
];
