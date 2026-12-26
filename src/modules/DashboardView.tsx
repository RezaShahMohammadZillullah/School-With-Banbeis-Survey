import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Lock } from 'lucide-react';
import type { Lang, ModuleId, SchoolState } from '../types/school';
import { calcCharacterAvg, formatBdt } from '../utils/schoolUtils';
import { Panel, primaryBtnCls, secondaryBtnCls } from '../components/ui';

import campusImage from '../assets/images/school_campus_banner_1797987244038.jpg';

const CAMPUS_IMAGE = campusImage;

export const DashboardView: React.FC<{
  state: SchoolState;
  lang: Lang;
  onNavigate: (id: ModuleId) => void;
}> = ({ state, lang, onNavigate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);

  const activeStudents = state.students.filter((s) => s.status === 'active').length;
  const pendingAdmissions = state.admissions.filter(
    (a) => a.status !== 'enrolled' && a.status !== 'rejected'
  ).length;
  const latestDate = '2026-12-22';
  const todayAtt = state.attendance.filter((a) => a.date === latestDate);
  const attRate =
    todayAtt.length > 0
      ? Math.round(
          (todayAtt.filter((a) => a.status === 'present' || a.status === 'late').length /
            todayAtt.length) *
            100
        )
      : 0;

  const feeCollected = state.payments.reduce(
    (sum, p) => sum + (p.type === 'payment' ? p.amountBdt : -p.amountBdt),
    0
  );
  const totalDues = state.invoices
    .filter((i) => i.status === 'unpaid' || i.status === 'partial')
    .reduce((sum, i) => sum + Math.max(0, i.amountBdt - i.discountBdt - i.paidBdt), 0);

  const otherIncome = state.ledger
    .filter((l) => l.type === 'income')
    .reduce((s, l) => s + (l.isReversal ? -l.amountBdt : l.amountBdt), 0);
  const totalExpense = state.ledger
    .filter((l) => l.type === 'expense')
    .reduce((s, l) => s + (l.isReversal ? -l.amountBdt : l.amountBdt), 0);
  const decSurplus = feeCollected + otherIncome - totalExpense;

  const avgChar =
    state.characterEvaluations.length > 0
      ? (
          state.characterEvaluations.reduce((s, e) => s + calcCharacterAvg(e.traits), 0) /
          state.characterEvaluations.length
        ).toFixed(1)
      : '—';

  const enabledCount = Object.values(state.enabledModules).filter(Boolean).length;
  const totalModules = Object.keys(state.enabledModules).length;

  const chartData = state.historicalFinance.slice(-6).map((m) => ({
    month: m.month,
    Income: m.feeIncome + m.otherIncome,
    Expense: m.expense,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        <Panel className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-500">
              {state.branding.name} · EIIN {state.branding.eiin} · {tx('Session', 'সেশন')}{' '}
              {state.branding.academicYear}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
              {tx(
                'December Admission & School Command Center',
                'ডিসেম্বর ভর্তি ও সম্পূর্ণ স্কুল ব্যবস্থাপনা কেন্দ্র'
              )}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              {tx(
                'Manage admissions, attendance, extra tuition, ECA, tests & 3 terminal exams, character growth, and accounts from one modular white-label workspace.',
                'ভর্তি থেকে শুরু করে হাজিরা, এক্সট্রা টিউশন, ECA, ক্লাস/সারপ্রাইজ টেস্ট, ৩টি টার্মিনাল পরীক্ষা, চরিত্র মূল্যায়ন এবং আয়-ব্যয়—সবই এক মডুলার সফটওয়্যারে।'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {state.enabledModules.admission && (
              <button
                type="button"
                onClick={() => onNavigate('admission')}
                className={primaryBtnCls}
              >
                {tx('Open Admission Desk', 'ভর্তি ডেস্ক খুলুন')}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {state.enabledModules.committee && (
              <button
                type="button"
                onClick={() => onNavigate('committee')}
                className={secondaryBtnCls}
              >
                <Lock className="h-3.5 w-3.5" />
                {tx('Committee Read-Only View', 'কমিটি ভিউ (Read-Only)')}
              </button>
            )}
            {state.activeRole === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('modules')}
                className={secondaryBtnCls}
              >
                {tx(`Configure Modules (${enabledCount}/${totalModules})`, `মডিউল সেটিংস (${enabledCount}/${totalModules})`)}
              </button>
            )}
          </div>
        </Panel>

        <Panel className="lg:col-span-4 overflow-hidden flex flex-col">
          <div className="relative flex-1 min-h-[200px] bg-slate-100">
            <img
              src={CAMPUS_IMAGE}
              alt={state.branding.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <div className="text-sm font-semibold">{state.branding.name}</div>
              <div className="text-xs text-white/80 mt-0.5">{state.branding.address}</div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Active Students', 'সক্রিয় শিক্ষার্থী')}</div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {activeStudents}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {pendingAdmissions} {tx('pending 2027 admissions', 'টি ২০২৭ ভর্তি আবেদন অপেক্ষমাণ')}
          </div>
        </Panel>
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Daily Attendance Rate', 'দৈনিক উপস্থিতির হার')}</div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {attRate}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {todayAtt.length} {tx('records logged on Dec 22', 'জনের হাজিরা (২২ ডিসেম্বর)')}
          </div>
        </Panel>
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Fee Collected / Dues', 'আদায়কৃত ফি / বকেয়া')}</div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatBdt(feeCollected)}
          </div>
          <div className="mt-1 text-xs text-amber-700 font-medium font-mono">
            {tx('Dues', 'বকেয়া')}: {formatBdt(totalDues)}
          </div>
        </Panel>
        <Panel className="p-5">
          <div className="text-xs text-slate-500">{tx('Character Index', 'চরিত্র মূল্যায়ন গড়')}</div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {avgChar} / 5.0
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {tx('Dec Cash Flow', 'ডিসেম্বর নিট')}: {formatBdt(decSurplus)}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-7 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {tx('Income vs Expense (Last 6 Months)', 'আয় বনাম ব্যয় (গত ৬ মাস)')}
              </h3>
              <p className="text-xs text-slate-500">
                {tx('Combined tuition, admission, and operating expenses (BDT)', 'বেতন, ভর্তি ও পরিচালন ব্যয়ের তুলনা (টাকা)')}
              </p>
            </div>
            {state.enabledModules.committee && (
              <button
                type="button"
                onClick={() => onNavigate('committee')}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: state.branding.brandColor }}
              >
                {tx('Full P/L Report →', 'বিস্তারিত লাভ-ক্ষতি →')}
              </button>
            )}
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => formatBdt(Number(val))} />
                <Bar dataKey="Income" fill={state.branding.brandColor} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {tx('December Admission Queue', 'ডিসেম্বর ভর্তি আবেদন তালিকা')}
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {tx('Live intake pipeline for session 2027', '২০২৭ সেশনের নতুন ভর্তি প্রবাহ')}
            </p>
            <div className="divide-y divide-slate-100">
              {state.admissions.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">{a.studentName}</div>
                    <div className="text-xs text-slate-500">
                      {a.appNo} · {a.targetClass}
                    </div>
                  </div>
                  <div className="text-xs font-semibold capitalize text-slate-700 shrink-0 pl-3">
                    {a.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {state.enabledModules.notices && state.notices[0] && (
            <div className="border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-500">{tx('Latest Notice', 'সর্বশেষ নোটিশ')}</div>
              <div className="text-sm font-medium text-slate-800 mt-1">{state.notices[0].title}</div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
};
