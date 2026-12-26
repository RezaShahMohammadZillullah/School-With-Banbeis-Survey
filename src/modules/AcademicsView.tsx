import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Lang, SchoolState } from '../types/school';
import { formatBdt, uid } from '../utils/schoolUtils';
import { inputCls, Panel, primaryBtnCls, SectionHeader } from '../components/ui';

export const AcademicsView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [tab, setTab] = useState<'tuition' | 'routine' | 'syllabus'>('tuition');
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [className, setClassName] = useState('Class 6');
  const [teacher, setTeacher] = useState('Mizanur Rahman');
  const [schedule, setSchedule] = useState('');
  const [fee, setFee] = useState('1200');

  const createBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;
    onUpdate((prev) => ({
      ...prev,
      extraTuitions: [
        {
          id: uid('et'),
          name: name.trim(),
          subject: subject.trim(),
          className,
          teacher,
          schedule: schedule.trim() || 'Sun, Tue · 3:00 PM',
          monthlyFeeBdt: Number(fee) || 1000,
          enrolledStudentIds: [],
        },
        ...prev.extraTuitions,
      ],
    }));
    setName('');
    setSubject('');
    setSchedule('');
  };

  const toggleEnroll = (batchId: string, studentId: string) => {
    if (readOnly) return;
    onUpdate((prev) => {
      const batch = prev.extraTuitions.find((b) => b.id === batchId);
      const isEnrolled = batch?.enrolledStudentIds.includes(studentId);
      return {
        ...prev,
        extraTuitions: prev.extraTuitions.map((b) =>
          b.id === batchId
            ? {
                ...b,
                enrolledStudentIds: isEnrolled
                  ? b.enrolledStudentIds.filter((id) => id !== studentId)
                  : [...b.enrolledStudentIds, studentId],
              }
            : b
        ),
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                extraTuitionBatches: isEnrolled
                  ? s.extraTuitionBatches.filter((id) => id !== batchId)
                  : Array.from(new Set([...s.extraTuitionBatches, batchId])),
              }
            : s
        ),
      };
    });
  };

  const updateSyllabus = (id: string, pct: number) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      syllabus: prev.syllabus.map((t) => (t.id === id ? { ...t, progressPct: pct } : t)),
    }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Classes, Routine & Extra Tuition', 'ক্লাস রুটিন, সিলেবাস ও এক্সট্রা টিউশন')}
        subtitle={tx(
          'Organize daily class schedules, track syllabus completion, and run school-managed extra coaching batches.',
          'ক্লাস রুটিন, সিলেবাসের অগ্রগতি এবং স্কুলের অধীনে পরিচালিত এক্সট্রা টিউশন বা কোচিং ব্যাচ ব্যবস্থাপনা।'
        )}
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {([
              ['tuition', tx('Extra Tuition', 'এক্সট্রা টিউশন')],
              ['routine', tx('Class Routine', 'ক্লাস রুটিন')],
              ['syllabus', tx('Syllabus Tracker', 'সিলেবাস অগ্রগতি')],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  tab === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      {tab === 'tuition' && (
        <div className="space-y-6">
          {!readOnly && (
            <Panel className="p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                {tx('Create Extra Tuition / Coaching Batch', 'নতুন এক্সট্রা টিউশন ব্যাচ তৈরি')}
              </h3>
              <form onSubmit={createBatch} className="grid gap-3 sm:grid-cols-6 items-end">
                <label className="text-xs text-slate-600 sm:col-span-2">
                  Batch Name
                  <input className={`${inputCls} mt-1`} required placeholder="e.g. Math Olympiad Prep" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="text-xs text-slate-600">
                  Subject
                  <input className={`${inputCls} mt-1`} required placeholder="Mathematics" value={subject} onChange={(e) => setSubject(e.target.value)} />
                </label>
                <label className="text-xs text-slate-600">
                  Class
                  <select className={`${inputCls} mt-1`} value={className} onChange={(e) => setClassName(e.target.value)}>
                    {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 7–8'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className="text-xs text-slate-600">
                  Monthly Fee
                  <input type="number" className={`${inputCls} mt-1`} value={fee} onChange={(e) => setFee(e.target.value)} />
                </label>
                <button type="submit" className={primaryBtnCls}>
                  <Plus className="h-4 w-4" />
                  Add Batch
                </button>
              </form>
            </Panel>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {state.extraTuitions.map((batch) => (
              <Panel key={batch.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{batch.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {batch.subject} · {batch.className} · {batch.teacher}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold font-mono text-slate-900">{formatBdt(batch.monthlyFeeBdt)}/mo</div>
                    <div className="text-xs text-slate-500">{batch.enrolledStudentIds.length} students</div>
                  </div>
                </div>
                <div className="text-xs text-slate-600 border-t border-slate-100 pt-2">
                  Schedule: {batch.schedule}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {state.students.slice(0, 6).map((s) => {
                    const enrolled = batch.enrolledStudentIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={readOnly}
                        onClick={() => toggleEnroll(batch.id, s.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium border transition cursor-pointer disabled:cursor-default ${
                          enrolled
                            ? 'bg-[var(--brand)] border-[var(--brand)] text-white'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {s.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </Panel>
            ))}
          </div>
        </div>
      )}

      {tab === 'routine' && (
        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Class</th>
                <th className="px-4 py-3 text-left font-medium">Day</th>
                <th className="px-4 py-3 text-left font-medium">Period / Time</th>
                <th className="px-4 py-3 text-left font-medium">Subject</th>
                <th className="px-4 py-3 text-left font-medium">Teacher</th>
                <th className="px-4 py-3 text-left font-medium">Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.routine.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.className}</td>
                  <td className="px-4 py-3 text-slate-700">{r.day}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{r.period} · {r.time}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{r.subject}</td>
                  <td className="px-4 py-3 text-slate-600">{r.teacher}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{r.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      {tab === 'syllabus' && (
        <Panel className="p-5 sm:p-6 divide-y divide-slate-100">
          {state.syllabus.map((t) => (
            <div key={t.id} className="py-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold text-sm text-slate-900">{t.subject} — {t.topic}</div>
                <div className="text-xs text-slate-500">{t.className} · {t.term}</div>
              </div>
              <div className="flex items-center gap-3 min-w-[220px]">
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={readOnly}
                  value={t.progressPct}
                  onChange={(e) => updateSyllabus(t.id, Number(e.target.value))}
                  className="flex-1 accent-[var(--brand)]"
                />
                <span className="font-mono text-xs font-semibold text-slate-800 w-10 text-right">
                  {t.progressPct}%
                </span>
              </div>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
};
