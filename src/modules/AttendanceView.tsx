import React, { useMemo, useState } from 'react';
import { History } from 'lucide-react';
import type { AttendanceStatus, Lang, SchoolState } from '../types/school';
import { todayIso, uid } from '../utils/schoolUtils';
import { inputCls, Panel, SectionHeader } from '../components/ui';

export const AttendanceView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [date, setDate] = useState('2026-12-22');
  const [className, setClassName] = useState('Class 6');
  const [tab, setTab] = useState<'mark' | 'audit'>('mark');

  const classStudents = useMemo(
    () => state.students.filter((s) => s.className === className),
    [state.students, className]
  );

  const getRecord = (studentId: string) =>
    state.attendance.find((a) => a.date === date && a.studentId === studentId);

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    if (readOnly) return;
    const student = state.students.find((s) => s.id === studentId);
    const existing = getRecord(studentId);
    const actor = state.activeRole === 'teacher' ? 'Mizanur Rahman' : 'Principal Office';

    onUpdate((prev) => {
      if (existing) {
        if (existing.status === status) return prev;
        return {
          ...prev,
          attendance: prev.attendance.map((a) =>
            a.id === existing.id ? { ...a, status, updatedAt: new Date().toISOString().slice(0, 16) } : a
          ),
          attendanceAudit: [
            {
              id: uid('aud'),
              recordId: existing.id,
              studentName: student?.name || studentId,
              date,
              fromStatus: existing.status,
              toStatus: status,
              actor,
              reason: 'Updated via Attendance register',
              timestamp: `${todayIso()} ${new Date().toTimeString().slice(0, 5)}`,
            },
            ...prev.attendanceAudit,
          ],
        };
      }
      return {
        ...prev,
        attendance: [
          {
            id: uid('att'),
            date,
            className,
            section: student?.section || 'A',
            studentId,
            status,
            markedBy: actor,
            updatedAt: new Date().toISOString().slice(0, 16),
          },
          ...prev.attendance,
        ],
      };
    });
  };

  const summary = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const s of classStudents) {
      const r = getRecord(s.id);
      if (r?.status === 'present') present++;
      else if (r?.status === 'absent') absent++;
      else if (r?.status === 'late') late++;
    }
    return { present, absent, late, unmarked: classStudents.length - (present + absent + late) };
  }, [classStudents, state.attendance, date]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Digital Attendance (Hajira)', 'ডিজিটাল হাজিরা')}
        subtitle={tx(
          'Mark daily Present, Absent, or Late with duplicate protection and full correction audit logging.',
          'প্রতিদিনের উপস্থিতি, অনুপস্থিতি ও দেরি রেকর্ড করুন; যেকোনো পরিবর্তনের স্বয়ংক্রিয় অডিট লগ সংরক্ষিত থাকে।'
        )}
        actions={
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('mark')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                tab === 'mark' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {tx('Daily Register', 'দৈনিক হাজিরা')}
            </button>
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer inline-flex items-center gap-1.5 ${
                tab === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              {tx('Audit Log', 'অডিট লগ')} ({state.attendanceAudit.length})
            </button>
          </div>
        }
      />

      {tab === 'mark' ? (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs font-medium text-slate-600">
              {tx('Date', 'তারিখ')}
              <input type="date" className={`${inputCls} mt-1 w-auto`} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Class', 'শ্রেণি')}
              <select className={`${inputCls} mt-1 w-auto`} value={className} onChange={(e) => setClassName(e.target.value)}>
                {['Class 6', 'Class 7', 'Class 8', 'Class 9'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-4 ml-auto text-sm font-mono">
              <span className="text-emerald-700 font-semibold">Present: {summary.present}</span>
              <span className="text-rose-700 font-semibold">Absent: {summary.absent}</span>
              <span className="text-amber-700 font-semibold">Late: {summary.late}</span>
              <span className="text-slate-500">Unmarked: {summary.unmarked}</span>
            </div>
          </div>

          <Panel className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Roll</th>
                  <th className="px-4 py-3 text-left font-medium">Student Name</th>
                  <th className="px-4 py-3 text-left font-medium">Section</th>
                  <th className="px-4 py-3 text-center font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Note / Marked By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classStudents.map((s) => {
                  const rec = getRecord(s.id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.roll}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                      <td className="px-4 py-3 text-slate-600">Sec {s.section}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 gap-0.5">
                          {(['present', 'absent', 'late'] as AttendanceStatus[]).map((st) => {
                            const active = rec?.status === st;
                            const activeCls =
                              st === 'present'
                                ? 'bg-emerald-700 text-white'
                                : st === 'absent'
                                ? 'bg-rose-700 text-white'
                                : 'bg-amber-600 text-white';
                            return (
                              <button
                                key={st}
                                type="button"
                                disabled={readOnly}
                                onClick={() => setStatus(s.id, st)}
                                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition cursor-pointer disabled:cursor-default ${
                                  active ? activeCls : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {rec ? `${rec.note ? rec.note + ' · ' : ''}by ${rec.markedBy}` : 'Not marked yet'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Timestamp</th>
                <th className="px-4 py-3 text-left font-medium">Student</th>
                <th className="px-4 py-3 text-left font-medium">Attendance Date</th>
                <th className="px-4 py-3 text-left font-medium">Change</th>
                <th className="px-4 py-3 text-left font-medium">Changed By</th>
                <th className="px-4 py-3 text-left font-medium">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.attendanceAudit.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{log.timestamp}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{log.studentName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{log.date}</td>
                  <td className="px-4 py-3 text-xs capitalize">
                    <span className="text-slate-500">{log.fromStatus}</span> → <strong className="text-slate-900">{log.toStatus}</strong>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">{log.actor}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
};
