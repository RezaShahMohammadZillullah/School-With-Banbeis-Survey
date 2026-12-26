import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Lock, Printer } from 'lucide-react';
import type { Lang, SchoolState } from '../types/school';
import { calcStudentExamTotal, downloadCsv, formatBdt, TRAIT_LABELS } from '../utils/schoolUtils';
import { Panel, PrintModal, SectionHeader, secondaryBtnCls } from '../components/ui';

const PIE_COLORS = ['#0F5132', '#1D4ED8', '#B45309', '#64748B', '#0F766E'];

export const CommitteeView: React.FC<{ state: SchoolState; lang: Lang }> = ({ state, lang }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [range, setRange] = useState<'6m' | '12m'>('12m');
  const [printOpen, setPrintOpen] = useState(false);

  const series = useMemo(() => {
    const src = range === '6m' ? state.historicalFinance.slice(-6) : state.historicalFinance;
    return src.map((m) => ({
      month: m.month,
      Revenue: m.feeIncome + m.otherIncome,
      Expense: m.expense,
      Profit: m.feeIncome + m.otherIncome - m.expense,
    }));
  }, [state.historicalFinance, range]);

  const totals = useMemo(() => {
    const revenue = series.reduce((s, r) => s + r.Revenue, 0);
    const expense = series.reduce((s, r) => s + r.Expense, 0);
    const profit = revenue - expense;
    const margin = revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : 0;
    return { revenue, expense, profit, margin };
  }, [series]);

  const expenseBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    for (const l of state.ledger) {
      if (l.type !== 'expense') continue;
      map[l.category] = (map[l.category] || 0) + (l.isReversal ? -l.amountBdt : l.amountBdt);
    }
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [state.ledger]);

  const terminalTrend = useMemo(() => {
    const terminals = state.exams.filter((e) => e.type.startsWith('terminal_'));
    return terminals.map((ex) => {
      const classStudents = state.students.filter((s) => s.className === ex.className);
      const totalsArr = classStudents
        .map((st) => calcStudentExamTotal(state.examMarks, ex.id, st.id))
        .filter((r) => r.count > 0)
        .map((r) => (r.total / (r.count * ex.totalMarks)) * 100);
      const avgPct =
        totalsArr.length > 0
          ? Math.round((totalsArr.reduce((a, b) => a + b, 0) / totalsArr.length) * 10) / 10
          : 0;
      return { term: ex.title.replace(' Exam', ''), avgPct };
    });
  }, [state.exams, state.examMarks, state.students]);

  const characterRadar = useMemo(() => {
    return TRAIT_LABELS.map((t) => {
      const vals = state.characterEvaluations.map((e) => e.traits[t.key]);
      const avg = vals.length > 0 ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
      return { trait: lang === 'en' ? t.en : t.bn, score: avg };
    });
  }, [state.characterEvaluations, lang]);

  const admissionFunnel = useMemo(() => {
    const statuses: Array<{ key: string; label: string }> = [
      { key: 'applied', label: 'Applied' },
      { key: 'shortlisted', label: 'Shortlisted' },
      { key: 'viva', label: 'Viva' },
      { key: 'approved', label: 'Approved' },
      { key: 'enrolled', label: 'Enrolled' },
    ];
    return statuses.map((s) => ({
      stage: s.label,
      count: state.admissions.filter((a) => a.status === s.key).length,
    }));
  }, [state.admissions]);

  const outstandingDues = state.invoices
    .filter((i) => i.status === 'unpaid' || i.status === 'partial')
    .reduce((sum, i) => sum + Math.max(0, i.amountBdt - i.discountBdt - i.paidBdt), 0);

  const exportBoardCsv = () => {
    downloadCsv(
      `${state.branding.shortName.toLowerCase()}-committee-pl-${range}.csv`,
      ['Month', 'Revenue (BDT)', 'Expense (BDT)', 'Net Surplus/Profit (BDT)'],
      series.map((s) => [s.month, s.Revenue, s.Expense, s.Profit])
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('School Management Committee — Read-Only Board Analytics', 'স্কুল ম্যানেজমেন্ট কমিটি — Read-Only অ্যানালিটিক্স')}
        subtitle={tx(
          'Live financial profit/loss, cash flow, terminal exam performance, attendance & character growth. Editing is disabled for committee governance.',
          'স্কুলের লাভ-ক্ষতি, আয়-ব্যয়, পরীক্ষার ফলাফল ও চরিত্র মূল্যায়নের গ্রাফিক্যাল রিপোর্ট। কমিটি সদস্যরা শুধু দেখতে পারবেন, পরিবর্তন করতে পারবেন না।'
        )}
        actions={
          <>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
              <Lock className="h-3.5 w-3.5 text-slate-500" />
              {tx('Read-Only Access', 'শুধুমাত্র দর্শনযোগ্য')}
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setRange('6m')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  range === '6m' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                6M
              </button>
              <button
                type="button"
                onClick={() => setRange('12m')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  range === '12m' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                12M
              </button>
            </div>
            <button type="button" onClick={exportBoardCsv} className={secondaryBtnCls}>
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button type="button" onClick={() => setPrintOpen(true)} className={secondaryBtnCls}>
              <Printer className="h-4 w-4" />
              {tx('Print Brief', 'রিপোর্ট প্রিন্ট')}
            </button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Total Revenue', 'মোট আয়')} ({range.toUpperCase()})</div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatBdt(totals.revenue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{tx('Tuition + Grants + Admission', 'বেতন, অনুদান ও ভর্তি ফি')}</div>
        </Panel>
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Operating Expenses', 'মোট ব্যয়')} ({range.toUpperCase()})</div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatBdt(totals.expense)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{tx('Salaries, Rent, Utilities', 'বেতন-ভাতা, ভাড়া ও ইউটিলিটি')}</div>
        </Panel>
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Net Surplus / Profit', 'নিট লাভ / উদ্বৃত্ত')}</div>
          <div
            className={`mt-2 text-2xl font-bold font-mono tabular-nums ${
              totals.profit >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {formatBdt(totals.profit)}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            {tx('Margin', 'মার্জিন')}: {totals.margin}%
          </div>
        </Panel>
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Current Fee Receivables', 'বর্তমান বকেয়া ফি')}</div>
          <div className="mt-2 text-2xl font-bold font-mono text-amber-700 tabular-nums">
            {formatBdt(outstandingDues)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {state.invoices.filter((i) => i.status === 'unpaid' || i.status === 'partial').length}{' '}
            {tx('open invoices', 'টি বকেয়া ইনভয়েস')}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-8 p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {tx('Profit & Loss Trend (Monthly Cash Flow)', 'লাভ-ক্ষতি প্রবণতা (মাসিক আয়-ব্যয়)')}
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            {tx('Revenue vs Operating Expense and Monthly Net Profit', 'আয়, ব্যয় ও মাসিক নিট মুনাফার তুলনামূলক চিত্র')}
          </p>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => formatBdt(Number(val))} />
                <Legend />
                <Area type="monotone" dataKey="Revenue" stroke={state.branding.brandColor} fill={state.branding.brandColor} fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="Expense" stroke="#DC2626" fill="#DC2626" fillOpacity={0.08} strokeWidth={2} />
                <Line type="monotone" dataKey="Profit" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="lg:col-span-4 p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {tx('Current Expense Breakdown', 'খাতভিত্তিক ব্যয়ের বণ্টন')}
          </h3>
          <p className="text-xs text-slate-500 mb-4">{tx('December 2026 operating ledger', 'ডিসেম্বর ২০২৬ পরিচালন ব্যয়')}</p>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
                  {expenseBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatBdt(Number(val))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {tx('3-Terminal Academic Growth', '৩ টার্মিনালে একাডেমিক অগ্রগতি')}
          </h3>
          <p className="text-xs text-slate-500 mb-4">{tx('Class average percentage across exams', 'শ্রেণির গড় নম্বর (%)')}</p>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={terminalTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="term" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Line type="monotone" dataKey="avgPct" stroke={state.branding.brandColor} strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {tx('Holistic Character Index', 'সামগ্রিক চরিত্র মূল্যায়ন')}
          </h3>
          <p className="text-xs text-slate-500 mb-4">{tx('8-trait average out of 5.0', '৮টি গুণের গড় স্কোর (৫.০ এর মধ্যে)')}</p>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={characterRadar}>
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis dataKey="trait" tick={{ fontSize: 10, fill: '#475569' }} />
                <Radar dataKey="score" stroke={state.branding.brandColor} fill={state.branding.brandColor} fillOpacity={0.22} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900">
            {tx('2027 Admission Funnel', '২০২৭ ভর্তি ফানেল')}
          </h3>
          <p className="text-xs text-slate-500 mb-4">{tx('Applicants by pipeline stage', 'ধাপ অনুযায়ী আবেদন সংখ্যা')}</p>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={admissionFunnel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <PrintModal
        open={printOpen}
        title="Committee Executive Financial Brief"
        branding={state.branding}
        onClose={() => setPrintOpen(false)}
      >
        <div className="space-y-4 text-sm">
          <div className="text-center font-bold text-base uppercase tracking-wide">
            Committee Performance & Profit/Loss Brief ({range.toUpperCase()})
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Total Revenue</div>
              <div className="text-lg font-bold font-mono">{formatBdt(totals.revenue)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Total Expense</div>
              <div className="text-lg font-bold font-mono">{formatBdt(totals.expense)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Net Profit / Surplus</div>
              <div className="text-lg font-bold font-mono">{formatBdt(totals.profit)}</div>
            </div>
          </div>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300 text-left">
                <th className="py-2">Month</th>
                <th className="py-2 text-right">Revenue</th>
                <th className="py-2 text-right">Expense</th>
                <th className="py-2 text-right">Net Profit</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {series.map((r) => (
                <tr key={r.month} className="border-b border-slate-100">
                  <td className="py-1.5 font-sans">{r.month}</td>
                  <td className="py-1.5 text-right">{formatBdt(r.Revenue)}</td>
                  <td className="py-1.5 text-right">{formatBdt(r.Expense)}</td>
                  <td className="py-1.5 text-right font-semibold">{formatBdt(r.Profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PrintModal>
    </div>
  );
};
