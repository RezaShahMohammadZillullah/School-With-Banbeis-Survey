import React, { useMemo, useState } from 'react';
import { Download, Search, X } from 'lucide-react';
import type { Lang, SchoolState, Student } from '../types/school';
import { calcCharacterAvg, downloadCsv, formatBdt } from '../utils/schoolUtils';
import { inputCls, Panel, SectionHeader, secondaryBtnCls } from '../components/ui';

export const StudentsView: React.FC<{ state: SchoolState; lang: Lang }> = ({ state, lang }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [selected, setSelected] = useState<Student | null>(null);

  const classes = useMemo(
    () => ['All', ...Array.from(new Set(state.students.map((s) => s.className)))],
    [state.students]
  );

  const rows = useMemo(
    () =>
      state.students.filter((s) => {
        const matchClass = classFilter === 'All' || s.className === classFilter;
        const q = query.trim().toLowerCase();
        const matchQ =
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.roll.toLowerCase().includes(q) ||
          s.guardianName.toLowerCase().includes(q) ||
          s.guardianPhone.includes(q);
        return matchClass && matchQ;
      }),
    [state.students, classFilter, query]
  );

  const exportRoster = () => {
    downloadCsv(
      `${state.branding.shortName.toLowerCase()}-students.csv`,
      ['Roll', 'Name', 'Class', 'Section', 'Guardian', 'Phone', 'Monthly Fee'],
      rows.map((s) => [s.roll, s.name, s.className, s.section, s.guardianName, s.guardianPhone, s.monthlyFeeBdt])
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Students & Classes Directory', 'শিক্ষার্থী ও শ্রেণি তালিকা')}
        subtitle={tx(
          'Search rosters, check guardian contacts, and inspect each student’s holistic academic, ECA, character, and fee snapshot.',
          'শ্রেণি ও নাম অনুযায়ী শিক্ষার্থী খুঁজুন এবং এক ক্লিকে পড়াশোনা, ECA, চরিত্র ও ফি-এর বিস্তারিত দেখুন।'
        )}
        actions={
          <button type="button" onClick={exportRoster} className={secondaryBtnCls}>
            <Download className="h-4 w-4" />
            {tx('Export CSV', 'CSV ডাউনলোড')}
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className={`${inputCls} pl-9`}
            placeholder={tx('Search by name, roll, or phone...', 'নাম, রোল বা মোবাইল নম্বর দিয়ে খুঁজুন...')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {classes.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setClassFilter(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                classFilter === c ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <Panel className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Roll / ID</th>
              <th className="px-4 py-3 text-left font-medium">Student</th>
              <th className="px-4 py-3 text-left font-medium">Class</th>
              <th className="px-4 py-3 text-left font-medium">Guardian</th>
              <th className="px-4 py-3 text-center font-medium">ECA / Tuition</th>
              <th className="px-4 py-3 text-right font-medium">Monthly Fee</th>
              <th className="px-4 py-3 text-right font-medium">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.roll}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                <td className="px-4 py-3 text-slate-700">{s.className} · Sec {s.section}</td>
                <td className="px-4 py-3">
                  <div className="text-slate-800">{s.guardianName}</div>
                  <div className="text-xs font-mono text-slate-500">{s.guardianPhone}</div>
                </td>
                <td className="px-4 py-3 text-center text-xs text-slate-600">
                  {s.ecaClubIds.length} clubs · {s.extraTuitionBatches.length} batches
                </td>
                <td className="px-4 py-3 text-right font-mono text-slate-800">{formatBdt(s.monthlyFeeBdt)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(s)}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: state.branding.brandColor }}
                  >
                    {tx('View 360°', 'প্রোফাইল')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white h-full overflow-y-auto border-l border-slate-200 p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-mono text-slate-500">{selected.roll} · {selected.className} ({selected.section})</div>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">{selected.name}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 py-4">
              <div><span className="text-slate-500 block">Guardian</span><strong className="text-slate-800">{selected.guardianName}</strong></div>
              <div><span className="text-slate-500 block">Phone</span><strong className="font-mono text-slate-800">{selected.guardianPhone}</strong></div>
              <div><span className="text-slate-500 block">Date of Birth</span><strong className="text-slate-800">{selected.dob}</strong></div>
              <div><span className="text-slate-500 block">Blood Group</span><strong className="text-slate-800">{selected.bloodGroup}</strong></div>
              <div className="col-span-2"><span className="text-slate-500 block">Address</span><strong className="text-slate-800">{selected.address}</strong></div>
            </div>

            {(() => {
              const att = state.attendance.filter((a) => a.studentId === selected.id);
              const presentPct = att.length > 0 ? Math.round((att.filter((a) => a.status !== 'absent').length / att.length) * 100) : 100;
              const charEvals = state.characterEvaluations.filter((e) => e.studentId === selected.id);
              const latestChar = charEvals[charEvals.length - 1];
              const dues = state.invoices
                .filter((i) => i.studentId === selected.id && (i.status === 'unpaid' || i.status === 'partial'))
                .reduce((s, i) => s + Math.max(0, i.amountBdt - i.discountBdt - i.paidBdt), 0);
              return (
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg border border-slate-200 p-3">
                    <div className="text-[11px] text-slate-500">Attendance</div>
                    <div className="text-lg font-bold font-mono">{presentPct}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3">
                    <div className="text-[11px] text-slate-500">Character</div>
                    <div className="text-lg font-bold font-mono">{latestChar ? calcCharacterAvg(latestChar.traits) : '—'}/5</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3">
                    <div className="text-[11px] text-slate-500">Fee Due</div>
                    <div className="text-lg font-bold font-mono">{formatBdt(dues)}</div>
                  </div>
                </div>
              );
            })()}

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Extra Tuition Batches</h4>
              {selected.extraTuitionBatches.length === 0 ? (
                <p className="text-xs text-slate-500">Not enrolled in extra tuition.</p>
              ) : (
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {state.extraTuitions
                    .filter((b) => selected.extraTuitionBatches.includes(b.id))
                    .map((b) => (
                      <li key={b.id} className="border-b border-slate-100 pb-1.5">
                        <div className="font-medium">{b.name}</div>
                        <div className="text-xs text-slate-500">{b.schedule} · {b.teacher}</div>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">ECA Clubs</h4>
              {selected.ecaClubIds.length === 0 ? (
                <p className="text-xs text-slate-500">No club memberships yet.</p>
              ) : (
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {state.ecaClubs
                    .filter((c) => selected.ecaClubIds.includes(c.id))
                    .map((c) => (
                      <li key={c.id} className="border-b border-slate-100 pb-1.5">
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.category} · Mentor: {c.mentor}</div>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
