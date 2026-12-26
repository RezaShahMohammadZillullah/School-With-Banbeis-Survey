import React, { useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Check, Printer } from 'lucide-react';
import type { CharacterTraits, Lang, SchoolState } from '../types/school';
import { calcCharacterAvg, todayIso, TRAIT_LABELS, uid } from '../utils/schoolUtils';
import { inputCls, Panel, primaryBtnCls, PrintModal, SectionHeader, secondaryBtnCls } from '../components/ui';

export const CharacterView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [studentId, setStudentId] = useState(state.students[0]?.id || '');
  const [remarks, setRemarks] = useState('');
  const [traits, setTraits] = useState<CharacterTraits>({
    honesty: 5, discipline: 4, respect: 5, cleanliness: 4,
    teamwork: 4, leadership: 4, punctuality: 4, empathy: 5,
  });
  const [logType, setLogType] = useState<'commendation' | 'guidance'>('commendation');
  const [logTitle, setLogTitle] = useState('');
  const [printOpen, setPrintOpen] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const student = state.students.find((s) => s.id === studentId) || state.students[0];
  const studentEvals = useMemo(
    () => state.characterEvaluations.filter((e) => e.studentId === studentId),
    [state.characterEvaluations, studentId]
  );
  const latest = studentEvals[studentEvals.length - 1];

  const radarData = TRAIT_LABELS.map((t) => ({
    trait: lang === 'en' ? t.en : t.bn,
    score: latest ? latest.traits[t.key] : traits[t.key],
  }));

  const saveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !student) return;
    onUpdate((prev) => ({
      ...prev,
      characterEvaluations: [
        ...prev.characterEvaluations,
        {
          id: uid('ce'),
          studentId: student.id,
          term: 'Final',
          date: todayIso(),
          traits: { ...traits },
          remarks: remarks.trim() || 'Consistent positive character development observed.',
          evaluatedBy: state.activeRole === 'teacher' ? 'Mizanur Rahman' : state.branding.principalName,
        },
      ],
    }));
    setRemarks('');
    setSavedMsg(tx('Character evaluation saved.', 'চরিত্র মূল্যায়ন সংরক্ষিত হয়েছে।'));
    setTimeout(() => setSavedMsg(''), 2200);
  };

  const addBehaviorLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !logTitle.trim() || !student) return;
    onUpdate((prev) => ({
      ...prev,
      behaviorLogs: [
        {
          id: uid('bl'),
          studentId: student.id,
          type: logType,
          title: logTitle.trim(),
          detail: 'Logged via Character Development panel.',
          date: todayIso(),
          actor: state.activeRole === 'teacher' ? 'Mizanur Rahman' : state.branding.principalName,
        },
        ...prev.behaviorLogs,
      ],
    }));
    setLogTitle('');
  };

  const studentLogs = state.behaviorLogs.filter((b) => b.studentId === studentId);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Holistic Character & Personal Growth', 'চরিত্র ও ব্যক্তিত্ব মূল্যায়ন')}
        subtitle={tx(
          'Evaluate students beyond marks across honesty, discipline, adab, cleanliness, teamwork, leadership, punctuality, and empathy.',
          'শুধু পরীক্ষার নম্বর নয়—সততা, শৃঙ্খলা, আদব, পরিচ্ছন্নতা, দলগত কাজ, নেতৃত্ব, সময়ানুবর্তিতা ও সহমর্মিতায় একজন পূর্ণাঙ্গ মানুষ হিসেবে মূল্যায়ন।'
        )}
        actions={
          <div className="flex items-center gap-2">
            <select
              className={`${inputCls} w-auto`}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            >
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.className})
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setPrintOpen(true)} className={secondaryBtnCls}>
              <Printer className="h-4 w-4" />
              {tx('Print Report', 'রিপোর্ট প্রিন্ট')}
            </button>
          </div>
        }
      />

      {savedMsg && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-5 p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{student?.name}</h3>
              <p className="text-xs text-slate-500">{student?.className} · Roll {student?.roll}</p>
            </div>
            <div className="text-right font-mono">
              <span className="text-2xl font-bold text-slate-900">
                {latest ? calcCharacterAvg(latest.traits) : calcCharacterAvg(traits)}
              </span>
              <span className="text-xs text-slate-500"> / 5.0</span>
            </div>
          </div>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis dataKey="trait" tick={{ fontSize: 11, fill: '#334155' }} />
                <Radar dataKey="score" stroke={state.branding.brandColor} fill={state.branding.brandColor} fillOpacity={0.22} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          {latest && (
            <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
              <strong className="text-slate-800">{latest.term} Remarks:</strong> {latest.remarks}
              <div className="text-slate-400 mt-1">— {latest.evaluatedBy} ({latest.date})</div>
            </div>
          )}
        </Panel>

        <Panel className="lg:col-span-7 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {readOnly
                ? tx('Character Rubric Snapshot', 'চরিত্র মূল্যায়ন সূচক')
                : tx('Update Holistic Evaluation (1–5 Scale)', 'নতুন চরিত্র মূল্যায়ন প্রদান (১–৫ স্কেল)')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              1 = Needs Care · 3 = Developing · 5 = Exemplary Role Model
            </p>
          </div>

          <form onSubmit={saveEvaluation} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {TRAIT_LABELS.map((t) => {
                const value = readOnly && latest ? latest.traits[t.key] : traits[t.key];
                return (
                  <div key={t.key} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                    <span className="text-sm text-slate-800">{lang === 'en' ? t.en : t.bn}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          disabled={readOnly}
                          onClick={() => setTraits((prev) => ({ ...prev, [t.key]: n }))}
                          className={`h-7 w-7 rounded-md font-mono text-xs font-semibold transition cursor-pointer disabled:cursor-default ${
                            value >= n
                              ? 'bg-[var(--brand)] text-white'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {!readOnly && (
              <>
                <input
                  className={inputCls}
                  placeholder={tx('Teacher mentorship remarks...', 'শিক্ষকের পরামর্শ ও মন্তব্য লিখুন...')}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
                <button type="submit" className={primaryBtnCls}>
                  <Check className="h-4 w-4" />
                  {tx('Save Evaluation', 'মূল্যায়ন সংরক্ষণ')}
                </button>
              </>
            )}
          </form>
        </Panel>
      </div>

      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            {tx('Behavior & Mentorship Log', 'আচরণ ও প্রশংসা লগ')}
          </h3>
          {!readOnly && (
            <form onSubmit={addBehaviorLog} className="flex flex-wrap gap-2">
              <select className={`${inputCls} w-auto`} value={logType} onChange={(e) => setLogType(e.target.value as 'commendation' | 'guidance')}>
                <option value="commendation">Commendation</option>
                <option value="guidance">Gentle Guidance</option>
              </select>
              <input className={`${inputCls} w-60`} placeholder="Log entry title..." value={logTitle} onChange={(e) => setLogTitle(e.target.value)} />
              <button type="submit" className={secondaryBtnCls}>Add Note</button>
            </form>
          )}
        </div>
        <div className="divide-y divide-slate-100">
          {studentLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">No behavioral notes recorded for this student yet.</p>
          ) : (
            studentLogs.map((l) => (
              <div key={l.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                <div>
                  <div className="font-semibold text-slate-900">{l.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{l.detail} · by {l.actor}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-xs font-semibold capitalize ${l.type === 'commendation' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {l.type}
                  </div>
                  <div className="text-xs font-mono text-slate-400">{l.date}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </Panel>

      <PrintModal
        open={printOpen}
        title={`Character Evaluation — ${student?.name || ''}`}
        branding={state.branding}
        onClose={() => setPrintOpen(false)}
      >
        {student && (
          <div className="space-y-4 text-sm">
            <div className="text-center font-bold text-base uppercase">
              Holistic Character & Personal Development Certificate
            </div>
            <p className="text-xs text-slate-600 text-center">
              Awarded to <strong>{student.name}</strong> ({student.className}, Roll <span className="font-mono">{student.roll}</span>)
            </p>
            <div className="grid grid-cols-2 gap-2 border border-slate-200 rounded-lg p-4 text-xs">
              {TRAIT_LABELS.map((t) => (
                <div key={t.key} className="flex justify-between border-b border-slate-100 py-1.5">
                  <span>{t.en}</span>
                  <strong className="font-mono">{(latest?.traits || traits)[t.key]} / 5</strong>
                </div>
              ))}
            </div>
            {latest && <p className="text-xs text-slate-700"><strong>Mentor Remarks:</strong> {latest.remarks}</p>}
          </div>
        )}
      </PrintModal>
    </div>
  );
};
