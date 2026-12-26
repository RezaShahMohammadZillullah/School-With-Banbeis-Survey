import React, { useState } from 'react';
import { Bus, BookOpen, Check, Printer } from 'lucide-react';
import type { Lang, SchoolState } from '../types/school';
import { calcCharacterAvg, formatBdt, todayIso, uid } from '../utils/schoolUtils';
import { SchoolLogo } from '../components/SchoolLogo';
import { inputCls, Panel, primaryBtnCls, PrintModal, SectionHeader, secondaryBtnCls } from '../components/ui';

export const HrView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const paySalary = (staffId: string) => {
    const member = state.staff.find((s) => s.id === staffId);
    if (!member || member.lastPaidMonth === '2026-12' || readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, lastPaidMonth: '2026-12' } : s)),
      ledger: [
        {
          id: uid('led'),
          entryNo: `SAL-${Math.floor(100 + Math.random() * 899)}`,
          type: 'expense',
          category: 'Faculty & Staff Salaries',
          amountBdt: member.monthlySalaryBdt,
          date: todayIso(),
          method: 'Bank',
          description: `Dec 2026 salary — ${member.name} (${member.empId})`,
        },
        ...prev.ledger,
      ],
    }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Teachers, Staff & Payroll', 'শিক্ষক, কর্মী ও বেতন-ভাতা')}
        subtitle={tx('Manage faculty roster and post December salary payments directly into the Accounts expense ledger.', 'শিক্ষক ও কর্মীদের তালিকা এবং এক ক্লিকে হিসাব লেজারে মাসিক বেতন এন্ট্রি।')}
      />
      <Panel className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left font-medium">ID</th>
              <th className="px-4 py-3 text-left font-medium">Name & Role</th>
              <th className="px-4 py-3 text-left font-medium">Department</th>
              <th className="px-4 py-3 text-right font-medium">Salary</th>
              <th className="px-4 py-3 text-left font-medium">Last Paid</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.staff.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.empId}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.role} · {s.phone}</div>
                </td>
                <td className="px-4 py-3 text-slate-700">{s.department}</td>
                <td className="px-4 py-3 text-right font-mono text-xs font-semibold">{formatBdt(s.monthlySalaryBdt)}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.lastPaidMonth}</td>
                <td className="px-4 py-3 text-right">
                  {s.lastPaidMonth === '2026-12' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Paid
                    </span>
                  ) : !readOnly ? (
                    <button type="button" onClick={() => paySalary(s.id)} className="text-xs font-semibold hover:underline cursor-pointer" style={{ color: state.branding.brandColor }}>
                      Pay Dec Salary
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Due</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
};

export const NoticesView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState<'All' | 'Guardians' | 'Teachers' | 'Students' | 'Committee'>('Guardians');
  const [body, setBody] = useState('');

  const addNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      notices: [
        { id: uid('not'), title: title.trim(), audience, body: body.trim(), date: todayIso(), postedBy: 'Principal Office' },
        ...prev.notices,
      ],
    }));
    setTitle('');
    setBody('');
  };

  const child = state.students.find((s) => s.id === state.activeGuardianStudentId) || state.students[0];
  const childChar = state.characterEvaluations.filter((e) => e.studentId === child?.id).slice(-1)[0];
  const childDues = state.invoices
    .filter((i) => i.studentId === child?.id && (i.status === 'unpaid' || i.status === 'partial'))
    .reduce((sum, i) => sum + Math.max(0, i.amountBdt - i.discountBdt - i.paidBdt), 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Notices & Guardian Communication', 'নোটিশ বোর্ড ও অভিভাবক পোর্টাল')}
        subtitle={tx('Broadcast school circulars and preview exactly what parents see for their child.', 'সকল নোটিশ প্রকাশ করুন এবং অভিভাবকের সন্তান-সম্পর্কিত ড্যাশবোর্ডের প্রিভিউ দেখুন।')}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          {!readOnly && (
            <Panel className="p-5">
              <form onSubmit={addNotice} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <input className={`${inputCls} sm:col-span-2`} required placeholder="Notice title..." value={title} onChange={(e) => setTitle(e.target.value)} />
                  <select className={inputCls} value={audience} onChange={(e) => setAudience(e.target.value as any)}>
                    <option>All</option><option>Guardians</option><option>Teachers</option><option>Students</option><option>Committee</option>
                  </select>
                </div>
                <textarea className={inputCls} rows={2} required placeholder="Message body..." value={body} onChange={(e) => setBody(e.target.value)} />
                <button type="submit" className={primaryBtnCls}>Publish Notice</button>
              </form>
            </Panel>
          )}
          <div className="space-y-3">
            {state.notices.map((n) => (
              <Panel key={n.id} className="p-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{n.audience} · {n.postedBy}</span>
                  <span className="font-mono">{n.date}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-900">{n.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{n.body}</p>
              </Panel>
            ))}
          </div>
        </div>

        <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-4 h-fit">
          <div>
            <div className="text-xs font-medium text-slate-500">Guardian Portal Preview</div>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">{child?.name}</h3>
            <div className="text-xs text-slate-500">{child?.className} · Roll {child?.roll}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500">Character Score</div>
              <div className="text-lg font-bold font-mono">{childChar ? calcCharacterAvg(childChar.traits) : '—'} / 5</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500">Pending Dues</div>
              <div className="text-lg font-bold font-mono">{formatBdt(childDues)}</div>
            </div>
          </div>
          {childChar && (
            <div className="text-xs text-slate-600 border-t border-slate-100 pt-3">
              <strong>Latest Teacher Note:</strong> {childChar.remarks}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
};

export const OperationsView: React.FC<{ state: SchoolState; lang: Lang }> = ({ state, lang }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Library & Transport Operations', 'লাইব্রেরি ও পরিবহন ব্যবস্থাপনা')}
        subtitle={tx('Optional operational add-on module — enable only for schools that operate libraries or bus routes.', 'ঐচ্ছিক মডিউল—যেসব স্কুলের লাইব্রেরি বা নিজস্ব বাস সার্ভিস আছে তারা এটি চালু রাখতে পারবে।')}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <BookOpen className="h-4 w-4 text-slate-500" /> Library Catalog
          </div>
          <div className="divide-y divide-slate-100">
            {state.books.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-slate-900">{b.title}</div>
                  <div className="text-xs text-slate-500">{b.code} · {b.author}</div>
                </div>
                <div className="font-mono text-xs text-slate-700">
                  {b.availableCopies}/{b.totalCopies} avail
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Bus className="h-4 w-4 text-slate-500" /> School Bus Routes
          </div>
          <div className="divide-y divide-slate-100">
            {state.transportRoutes.map((r) => (
              <div key={r.id} className="py-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <strong className="text-slate-900">{r.routeName}</strong>
                  <span className="font-mono text-xs font-semibold">{formatBdt(r.monthlyFeeBdt)}/mo</span>
                </div>
                <div className="text-xs text-slate-500">{r.vehicleNo} · Driver: {r.driverName} ({r.driverPhone})</div>
                <div className="text-xs text-slate-600">{r.stops}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};

export const DocumentsView: React.FC<{ state: SchoolState; lang: Lang }> = ({ state, lang }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [studentId, setStudentId] = useState(state.students[0]?.id || '');
  const [docType, setDocType] = useState<'id' | 'certificate'>('id');
  const [printOpen, setPrintOpen] = useState(false);

  const student = state.students.find((s) => s.id === studentId) || state.students[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('ID Cards & Certificates', 'আইডি কার্ড ও প্রশংসাপত্র')}
        subtitle={tx('Auto-branded printable documents carrying your live School Name, Logo, and EIIN number.', 'স্কুলের নাম, লোগো ও EIIN সহ স্বয়ংক্রিয় প্রিন্টযোগ্য আইডি কার্ড ও সনদপত্র।')}
        actions={
          <div className="flex items-center gap-2">
            <select className={`${inputCls} w-auto`} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {state.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.roll})</option>)}
            </select>
            <button type="button" onClick={() => setPrintOpen(true)} className={primaryBtnCls}>
              <Printer className="h-4 w-4" /> Print
            </button>
          </div>
        }
      />

      <div className="inline-flex rounded-lg bg-slate-100 p-1">
        <button type="button" onClick={() => setDocType('id')} className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${docType === 'id' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}>Student ID Card</button>
        <button type="button" onClick={() => setDocType('certificate')} className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${docType === 'certificate' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}>Testimonial / Certificate</button>
      </div>

      {student && docType === 'id' && (
        <Panel className="max-w-sm overflow-hidden">
          <div className="p-4 text-white flex items-center gap-3" style={{ backgroundColor: state.branding.brandColor }}>
            <SchoolLogo branding={state.branding} size="sm" />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{state.branding.name}</div>
              <div className="text-[11px] font-mono text-white/85">EIIN: {state.branding.eiin}</div>
            </div>
          </div>
          <div className="p-5 space-y-2 text-sm">
            <div className="text-lg font-bold text-slate-900">{student.name}</div>
            <div className="text-xs font-mono text-slate-600">Roll: {student.roll} · {student.className} (Sec {student.section})</div>
            <div className="text-xs text-slate-600">Guardian: {student.guardianName}</div>
            <div className="text-xs font-mono text-slate-600">Phone: {student.guardianPhone}</div>
            <div className="text-xs text-slate-500">Blood Group: {student.bloodGroup} · Session {state.branding.academicYear}</div>
          </div>
        </Panel>
      )}

      {student && docType === 'certificate' && (
        <Panel className="max-w-2xl p-8 space-y-5 border-2 border-slate-200">
          <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
            <SchoolLogo branding={state.branding} size="lg" />
            <div>
              <div className="text-xl font-bold" style={{ color: state.branding.brandColor }}>{state.branding.name}</div>
              <div className="text-xs text-slate-500 font-mono">EIIN: {state.branding.eiin} · {state.branding.address}</div>
            </div>
          </div>
          <h3 className="text-center text-lg font-bold uppercase tracking-wider">Character & Study Testimonial</h3>
          <p className="text-sm leading-7 text-slate-700">
            This is to certify that <strong>{student.name}</strong>, ward of <strong>{student.guardianName}</strong>, Roll <strong className="font-mono">{student.roll}</strong>, is a regular student of <strong>{student.className} (Section {student.section})</strong> during academic session <strong>{state.branding.academicYear}</strong>. To the best of my knowledge, they bear an exemplary moral character and actively uphold the values of {state.branding.name}.
          </p>
        </Panel>
      )}

      <PrintModal open={printOpen} title="Print Document" branding={state.branding} onClose={() => setPrintOpen(false)}>
        {student && (
          <div className="space-y-3 text-sm">
            <div className="text-center font-bold text-base uppercase">
              {docType === 'id' ? 'Student Identity Record' : 'Character & Study Testimonial'}
            </div>
            <p className="leading-7">
              Student: <strong>{student.name}</strong> · Roll: <strong className="font-mono">{student.roll}</strong> · Class: <strong>{student.className} ({student.section})</strong> · Guardian: <strong>{student.guardianName}</strong> ({student.guardianPhone}).
            </p>
          </div>
        )}
      </PrintModal>
    </div>
  );
};
