import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Printer } from 'lucide-react';
import type { Exam, ExamType, Lang, SchoolState } from '../types/school';
import { calcBdGrade, calcStudentExamTotal, todayIso, uid } from '../utils/schoolUtils';
import { inputCls, Panel, primaryBtnCls, PrintModal, SectionHeader, secondaryBtnCls } from '../components/ui';

export const ExamsView: React.FC<{
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, readOnly, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [selectedExamId, setSelectedExamId] = useState(state.exams[state.exams.length - 1]?.id || state.exams[0]?.id || '');
  const [reportStudentId, setReportStudentId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<ExamType>('surprise_test');
  const [newTotal, setNewTotal] = useState('20');

  const activeExam = state.exams.find((e) => e.id === selectedExamId) || state.exams[0];
  const classStudents = useMemo(
    () => (activeExam ? state.students.filter((s) => s.className === activeExam.className) : []),
    [state.students, activeExam]
  );

  const getMark = (studentId: string, subject: string) =>
    state.examMarks.find(
      (m) => m.examId === activeExam?.id && m.studentId === studentId && m.subject === subject
    )?.marks ?? '';

  const setMark = (studentId: string, subject: string, rawVal: string) => {
    if (readOnly || !activeExam) return;
    const val = Math.max(0, Math.min(activeExam.totalMarks, Number(rawVal) || 0));
    onUpdate((prev) => {
      const idx = prev.examMarks.findIndex(
        (m) => m.examId === activeExam.id && m.studentId === studentId && m.subject === subject
      );
      if (idx >= 0) {
        const next = [...prev.examMarks];
        next[idx] = { ...next[idx], marks: val };
        return { ...prev, examMarks: next };
      }
      return {
        ...prev,
        examMarks: [
          ...prev.examMarks,
          { id: uid('mk'), examId: activeExam.id, studentId, subject, marks: val },
        ],
      };
    });
  };

  const createExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const ex: Exam = {
      id: uid('ex'),
      title: newTitle.trim(),
      type: newType,
      className: 'Class 6',
      date: todayIso(),
      totalMarks: Number(newTotal) || 20,
      subjects: newType === 'surprise_test' ? ['Mathematics', 'English'] : ['Bangla', 'English', 'Mathematics', 'Science'],
    };
    onUpdate((prev) => ({ ...prev, exams: [...prev.exams, ex] }));
    setSelectedExamId(ex.id);
    setNewTitle('');
    setShowNew(false);
  };

  const rankings = useMemo(() => {
    if (!activeExam) return [];
    return classStudents
      .map((s) => {
        const res = calcStudentExamTotal(state.examMarks, activeExam.id, s.id);
        const maxTotal = activeExam.subjects.length * activeExam.totalMarks;
        const avgPerSubject = res.count > 0 ? res.total / res.count : 0;
        const grade = calcBdGrade(avgPerSubject, activeExam.totalMarks);
        return { student: s, total: res.total, maxTotal, pct: maxTotal > 0 ? Math.round((res.total / maxTotal) * 1000) / 10 : 0, grade };
      })
      .sort((a, b) => b.total - a.total);
  }, [activeExam, classStudents, state.examMarks]);

  const subjectChart = useMemo(() => {
    if (!activeExam) return [];
    return activeExam.subjects.map((subj) => {
      const vals = state.examMarks
        .filter((m) => m.examId === activeExam.id && m.subject === subj)
        .map((m) => m.marks);
      const avg = vals.length > 0 ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
      return { subject: subj, Average: avg };
    });
  }, [activeExam, state.examMarks]);

  const reportStudent = state.students.find((s) => s.id === reportStudentId) || null;

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Tests & 3 Terminal Exams', 'ক্লাস টেস্ট, সারপ্রাইজ টেস্ট ও ৩টি টার্মিনাল পরীক্ষা')}
        subtitle={tx(
          'Enter marks across Class Tests, Surprise Tests, and all 3 Terminals with automatic GPA 5.0 calculation, merit rank, and printable Progress Cards.',
          'ক্লাস টেস্ট, সারপ্রাইজ টেস্ট ও ৩টি টার্মিনাল পরীক্ষার নম্বর এন্ট্রি, স্বয়ংক্রিয় GPA 5.0, মেধা তালিকা ও প্রিন্টযোগ্য মার্কশিট।'
        )}
        actions={
          !readOnly && (
            <button type="button" onClick={() => setShowNew((v) => !v)} className={primaryBtnCls}>
              <Plus className="h-4 w-4" />
              {tx('Add Test / Exam', 'নতুন পরীক্ষা যোগ করুন')}
            </button>
          )
        }
      />

      {showNew && !readOnly && (
        <Panel className="p-5">
          <form onSubmit={createExam} className="grid gap-3 sm:grid-cols-4 items-end">
            <label className="text-xs text-slate-600">
              Exam Title
              <input className={`${inputCls} mt-1`} required placeholder="e.g. Surprise Test 02" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            </label>
            <label className="text-xs text-slate-600">
              Type
              <select className={`${inputCls} mt-1`} value={newType} onChange={(e) => setNewType(e.target.value as ExamType)}>
                <option value="class_test">Class Test</option>
                <option value="surprise_test">Surprise Test</option>
                <option value="terminal_1">1st Terminal</option>
                <option value="terminal_2">2nd Terminal</option>
                <option value="terminal_3">Final Terminal</option>
              </select>
            </label>
            <label className="text-xs text-slate-600">
              Full Marks / Subject
              <input type="number" className={`${inputCls} mt-1`} value={newTotal} onChange={(e) => setNewTotal(e.target.value)} />
            </label>
            <button type="submit" className={primaryBtnCls}>Create Exam</button>
          </form>
        </Panel>
      )}

      <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1 w-fit">
        {state.exams.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setSelectedExamId(ex.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
              ex.id === activeExam?.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {ex.title}
          </button>
        ))}
      </div>

      {activeExam && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Panel className="lg:col-span-8 overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <strong className="text-sm text-slate-900">{activeExam.title} · {activeExam.className}</strong>
              <span>Date: {activeExam.date} · Full Marks: {activeExam.totalMarks}/subject</span>
            </div>
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium">Rank</th>
                  <th className="px-3 py-2.5 text-left font-medium">Student</th>
                  {activeExam.subjects.map((sub) => (
                    <th key={sub} className="px-2 py-2.5 text-center font-medium">{sub}</th>
                  ))}
                  <th className="px-3 py-2.5 text-right font-medium">Total</th>
                  <th className="px-3 py-2.5 text-center font-medium">Grade</th>
                  <th className="px-3 py-2.5 text-right font-medium">Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rankings.map((row, idx) => (
                  <tr key={row.student.id} className="hover:bg-slate-50/60">
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-500">#{idx + 1}</td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900 whitespace-nowrap">{row.student.name}</td>
                    {activeExam.subjects.map((sub) => (
                      <td key={sub} className="px-2 py-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={activeExam.totalMarks}
                          disabled={readOnly}
                          value={getMark(row.student.id, sub)}
                          onChange={(e) => setMark(row.student.id, sub, e.target.value)}
                          className="w-14 rounded border border-slate-200 bg-white px-1.5 py-1 text-center font-mono text-xs disabled:bg-slate-50"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-slate-900">
                      {row.total}/{row.maxTotal}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-xs font-bold text-slate-800">
                      {row.grade.letter} ({row.grade.gpa.toFixed(1)})
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setReportStudentId(row.student.id)}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                      >
                        <Printer className="h-3 w-3" />
                        Card
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel className="lg:col-span-4 p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              {tx('Subject Average Score', 'বিষয়ভিত্তিক গড় নম্বর')}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Out of {activeExam.totalMarks} marks</p>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis domain={[0, activeExam.totalMarks]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="Average" fill={state.branding.brandColor} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      )}

      <PrintModal
        open={Boolean(reportStudent && activeExam)}
        title={`Progress Card — ${reportStudent?.name || ''}`}
        branding={state.branding}
        onClose={() => setReportStudentId(null)}
      >
        {reportStudent && activeExam && (
          <div className="space-y-4 text-sm">
            <div className="text-center font-bold text-base uppercase">
              Academic Progress Card · {activeExam.title}
            </div>
            <div className="grid grid-cols-3 gap-2 border border-slate-200 rounded-lg p-3 text-xs">
              <div><span className="text-slate-500 block">Student</span><strong>{reportStudent.name}</strong></div>
              <div><span className="text-slate-500 block">Roll / ID</span><strong className="font-mono">{reportStudent.roll}</strong></div>
              <div><span className="text-slate-500 block">Class</span><strong>{reportStudent.className} · Sec {reportStudent.section}</strong></div>
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-left">
                  <th className="py-2">Subject</th>
                  <th className="py-2 text-right">Full Marks</th>
                  <th className="py-2 text-right">Obtained</th>
                  <th className="py-2 text-center">Grade</th>
                  <th className="py-2 text-right">GPA</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {activeExam.subjects.map((sub) => {
                  const val = Number(getMark(reportStudent.id, sub) || 0);
                  const g = calcBdGrade(val, activeExam.totalMarks);
                  return (
                    <tr key={sub} className="border-b border-slate-100">
                      <td className="py-2 font-sans font-medium">{sub}</td>
                      <td className="py-2 text-right">{activeExam.totalMarks}</td>
                      <td className="py-2 text-right font-semibold">{val}</td>
                      <td className="py-2 text-center">{g.letter}</td>
                      <td className="py-2 text-right">{g.gpa.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </PrintModal>
    </div>
  );
};
