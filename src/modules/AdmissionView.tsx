import React, { useState } from 'react';
import { Check, Plus, Printer, UserPlus } from 'lucide-react';
import type { AdmissionApplication, Lang, SchoolState, Student } from '../types/school';
import { todayIso, uid } from '../utils/schoolUtils';
import { inputCls, Panel, primaryBtnCls, PrintModal, SectionHeader, secondaryBtnCls } from '../components/ui';

const STAGES: Array<{ key: AdmissionApplication['status']; label: string }> = [
  { key: 'applied', label: 'Applied' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'viva', label: 'Viva / Test' },
  { key: 'approved', label: 'Approved' },
  { key: 'enrolled', label: 'Enrolled' },
];

export const AdmissionView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [filter, setFilter] = useState<'all' | AdmissionApplication['status']>('all');
  const [showForm, setShowForm] = useState(false);
  const [printApp, setPrintApp] = useState<AdmissionApplication | null>(null);
  const [toast, setToast] = useState('');

  const [studentName, setStudentName] = useState('');
  const [targetClass, setTargetClass] = useState('Class 6');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [dob, setDob] = useState('2015-01-01');
  const [prevSchool, setPrevSchool] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !guardianName.trim() || !guardianPhone.trim()) return;
    const nextNum = 101 + state.admissions.length;
    const newApp: AdmissionApplication = {
      id: uid('adm'),
      appNo: `ADM-2027-0${nextNum}`,
      studentName: studentName.trim(),
      targetClass,
      gender,
      dob,
      previousSchool: prevSchool.trim() || 'N/A',
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim(),
      guardianEmail: guardianEmail.trim() || undefined,
      address: address.trim() || 'Dhaka',
      session: '2027',
      appliedDate: todayIso(),
      status: 'applied',
      note: note.trim() || undefined,
    };
    onUpdate((prev) => ({ ...prev, admissions: [newApp, ...prev.admissions] }));
    setStudentName('');
    setPrevSchool('');
    setGuardianName('');
    setGuardianPhone('');
    setGuardianEmail('');
    setAddress('');
    setNote('');
    setShowForm(false);
    notify(tx(`Application ${newApp.appNo} submitted.`, `আবেদন ${newApp.appNo} জমা হয়েছে।`));
  };

  const moveStage = (id: string, status: AdmissionApplication['status'], score?: number) => {
    onUpdate((prev) => ({
      ...prev,
      admissions: prev.admissions.map((a) =>
        a.id === id ? { ...a, status, admissionScore: score ?? a.admissionScore } : a
      ),
    }));
  };

  const enrollStudent = (app: AdmissionApplication) => {
    if (app.status !== 'approved') return;
    const newStudentId = uid('st');
    const roll = `2027-${Math.floor(100 + Math.random() * 899)}`;
    const newStudent: Student = {
      id: newStudentId,
      roll,
      name: app.studentName,
      className: app.targetClass,
      section: 'A',
      gender: app.gender,
      dob: app.dob,
      guardianName: app.guardianName,
      guardianPhone: app.guardianPhone,
      guardianEmail: app.guardianEmail,
      address: app.address,
      bloodGroup: 'O+',
      admittedDate: todayIso(),
      status: 'active',
      extraTuitionBatches: [],
      ecaClubIds: [],
      monthlyFeeBdt: app.targetClass === 'Class 9' ? 4800 : app.targetClass === 'Class 8' ? 4200 : 3500,
    };
    const invNo = `INV-2027-${Math.floor(1000 + Math.random() * 8999)}`;
    onUpdate((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      admissions: prev.admissions.map((a) =>
        a.id === app.id ? { ...a, status: 'enrolled', assignedStudentId: newStudentId } : a
      ),
      invoices: [
        {
          id: uid('inv'),
          invoiceNo: invNo,
          studentId: newStudentId,
          title: `Admission Fee — Session 2027 (${app.targetClass})`,
          period: '2027-01',
          dueDate: '2027-01-05',
          amountBdt: 8500,
          discountBdt: 0,
          paidBdt: 0,
          status: 'unpaid',
          category: 'admission',
        },
        ...prev.invoices,
      ],
    }));
    notify(tx(`${app.studentName} enrolled (${roll}) & admission invoice created.`, `${app.studentName} ভর্তি হয়েছে (${roll}) এবং ভর্তি বিল তৈরি হয়েছে।`));
  };

  const filtered = filter === 'all' ? state.admissions : state.admissions.filter((a) => a.status === filter);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Admission & Enrollment (Session 2027)', 'ভর্তি ও নিবন্ধন (সেশন ২০২৭)')}
        subtitle={tx(
          'December intake pipeline with sibling mobile support, optional email, approval gate, and instant student enrollment.',
          'ডিসেম্বর ভর্তির সম্পূর্ণ প্রক্রিয়া: ভাইবোনের জন্য একই মোবাইল নম্বর, অনুমোদনের পর সরাসরি শিক্ষার্থী তালিকায় যুক্ত করা ও ভর্তি বিল তৈরি।'
        )}
        actions={
          !readOnly && (
            <button type="button" onClick={() => setShowForm((v) => !v)} className={primaryBtnCls}>
              <Plus className="h-4 w-4" />
              {tx('New Application', 'নতুন ভর্তি আবেদন')}
            </button>
          )
        }
      />

      {toast && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          {toast}
        </div>
      )}

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {STAGES.map((s) => {
          const count = state.admissions.filter((a) => a.status === s.key).length;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setFilter(filter === s.key ? 'all' : s.key)}
              className={`text-left rounded-xl border p-4 transition cursor-pointer ${
                filter === s.key
                  ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="text-xs text-slate-500">{s.label}</div>
              <div className="mt-1 text-2xl font-bold font-mono text-slate-900 tabular-nums">{count}</div>
            </button>
          );
        })}
      </div>

      {showForm && !readOnly && (
        <Panel className="p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">
            {tx('Submit Admission Application', 'নতুন ভর্তি আবেদন ফর্ম')}
          </h3>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-medium text-slate-600">
              {tx('Student Full Name', 'শিক্ষার্থীর নাম')} *
              <input className={`${inputCls} mt-1`} required value={studentName} onChange={(e) => setStudentName(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Target Class', 'ভর্তির শ্রেণি')}
              <select className={`${inputCls} mt-1`} value={targetClass} onChange={(e) => setTargetClass(e.target.value)}>
                {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Gender', 'লিঙ্গ')}
              <select className={`${inputCls} mt-1`} value={gender} onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Date of Birth', 'জন্ম তারিখ')}
              <input type="date" className={`${inputCls} mt-1`} value={dob} onChange={(e) => setDob(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Previous School', 'পূর্ববর্তী স্কুল')}
              <input className={`${inputCls} mt-1`} value={prevSchool} onChange={(e) => setPrevSchool(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Guardian Name', 'অভিভাবকের নাম')} *
              <input className={`${inputCls} mt-1`} required value={guardianName} onChange={(e) => setGuardianName(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Mobile (siblings allowed)', 'মোবাইল নম্বর (ভাইবোনের ক্ষেত্রে একই হতে পারে)')} *
              <input className={`${inputCls} mt-1`} required value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} placeholder="017XXXXXXXX" />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Email (optional)', 'ইমেইল (ঐচ্ছিক)')}
              <input type="email" className={`${inputCls} mt-1`} value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              {tx('Address', 'ঠিকানা')}
              <input className={`${inputCls} mt-1`} value={address} onChange={(e) => setAddress(e.target.value)} />
            </label>
            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
              {tx('Notes', 'মন্তব্য')}
              <input className={`${inputCls} mt-1`} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            <div className="flex items-end gap-2">
              <button type="submit" className={primaryBtnCls}>
                <Check className="h-4 w-4" />
                {tx('Save Application', 'সংরক্ষণ করুন')}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className={secondaryBtnCls}>
                {tx('Cancel', 'বাতিল')}
              </button>
            </div>
          </form>
        </Panel>
      )}

      <Panel className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left font-medium">App No</th>
              <th className="px-4 py-3 text-left font-medium">Applicant</th>
              <th className="px-4 py-3 text-left font-medium">Class</th>
              <th className="px-4 py-3 text-left font-medium">Guardian & Mobile</th>
              <th className="px-4 py-3 text-center font-medium">Test Score</th>
              <th className="px-4 py-3 text-left font-medium">Stage</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">{app.appNo}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">{app.studentName}</div>
                  <div className="text-xs text-slate-500">{app.previousSchool} · {app.appliedDate}</div>
                </td>
                <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{app.targetClass}</td>
                <td className="px-4 py-3">
                  <div className="text-slate-800">{app.guardianName}</div>
                  <div className="text-xs font-mono text-slate-500">{app.guardianPhone}</div>
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs">
                  {app.admissionScore !== undefined ? `${app.admissionScore}/100` : '—'}
                </td>
                <td className="px-4 py-3 text-xs font-semibold capitalize text-slate-700">
                  {app.status}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                  <button
                    type="button"
                    onClick={() => setPrintApp(app)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Form
                  </button>
                  {!readOnly && app.status === 'applied' && (
                    <button type="button" onClick={() => moveStage(app.id, 'shortlisted')} className="text-xs font-semibold text-slate-700 hover:underline cursor-pointer">
                      Shortlist
                    </button>
                  )}
                  {!readOnly && app.status === 'shortlisted' && (
                    <button type="button" onClick={() => moveStage(app.id, 'viva', 82)} className="text-xs font-semibold text-slate-700 hover:underline cursor-pointer">
                      Viva Score
                    </button>
                  )}
                  {!readOnly && app.status === 'viva' && (
                    <button type="button" onClick={() => moveStage(app.id, 'approved')} className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">
                      Approve
                    </button>
                  )}
                  {!readOnly && app.status === 'approved' && (
                    <button
                      type="button"
                      onClick={() => enrollStudent(app)}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--brand)] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Enroll
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <PrintModal
        open={Boolean(printApp)}
        title={`Admission Form — ${printApp?.appNo || ''}`}
        branding={state.branding}
        onClose={() => setPrintApp(null)}
      >
        {printApp && (
          <div className="space-y-4 text-sm">
            <div className="text-center font-bold text-base uppercase">
              Admission Application Form · Session {printApp.session}
            </div>
            <div className="grid grid-cols-2 gap-3 border border-slate-200 rounded-lg p-4">
              <div><span className="text-xs text-slate-500 block">Application No</span><strong className="font-mono">{printApp.appNo}</strong></div>
              <div><span className="text-xs text-slate-500 block">Target Class</span><strong>{printApp.targetClass}</strong></div>
              <div><span className="text-xs text-slate-500 block">Student Name</span><strong>{printApp.studentName}</strong></div>
              <div><span className="text-xs text-slate-500 block">Gender / DOB</span><strong>{printApp.gender} · {printApp.dob}</strong></div>
              <div><span className="text-xs text-slate-500 block">Guardian Name</span><strong>{printApp.guardianName}</strong></div>
              <div><span className="text-xs text-slate-500 block">Mobile</span><strong className="font-mono">{printApp.guardianPhone}</strong></div>
              <div><span className="text-xs text-slate-500 block">Previous School</span><strong>{printApp.previousSchool}</strong></div>
              <div><span className="text-xs text-slate-500 block">Status / Score</span><strong className="capitalize">{printApp.status} {printApp.admissionScore ? `(${printApp.admissionScore}/100)` : ''}</strong></div>
              <div className="col-span-2"><span className="text-xs text-slate-500 block">Address</span><strong>{printApp.address}</strong></div>
            </div>
          </div>
        )}
      </PrintModal>
    </div>
  );
};
