import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  Globe,
  GraduationCap,
  HelpCircle,
  PhoneCall,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import type { Lang, SchoolState, StaffMember, Student } from '../types/school';
import { Panel, PrintModal, SectionHeader, inputCls, primaryBtnCls, secondaryBtnCls } from '../components/ui';
import {
  AGE_BUCKETS,
  BANBEIS_CLASSES,
  BANBEIS_HEAD_OFFICE_CONTACTS,
  BANBEIS_RELIGIONS,
  BANBEIS_SECTIONS,
  BANBEIS_SECTION_BN,
  GUARDIAN_OCCUPATIONS,
  SMC_AGENDA_OPTIONS,
  SPECIAL_NEEDS_CATEGORIES,
  UITRCE_DISTRICT_HELPLINE,
  computeBanbeisBridge,
  runBanbeisValidations,
} from '../utils/banbeisEngine';

type BanbeisTab = 'sync' | 'sec1' | 'sec2' | 'sec3' | 'sec4' | 'guide';

interface Props {
  state: SchoolState;
  lang: Lang;
  readOnly: boolean;
  onUpdate: React.Dispatch<React.SetStateAction<SchoolState>>;
}

export const BanbeisView: React.FC<Props> = ({ state, lang, readOnly, onUpdate }) => {
  const [tab, setTab] = useState<BanbeisTab>('sync');
  const [helplineQuery, setHelplineQuery] = useState('');
  const [printOpen, setPrintOpen] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');
  const [sec2Table, setSec2Table] = useState<'overview' | 'religion' | 'age' | 'occupation' | 'results' | 'roster'>('overview');

  const b = state.banbeis;
  const bridge = useMemo(() => computeBanbeisBridge(state), [state]);
  const validations = useMemo(() => runBanbeisValidations(state, bridge), [state, bridge]);

  const blockers = validations.filter((v) => v.severity === 'blocker');
  const passedBlockers = blockers.filter((v) => v.passed).length;
  const readinessPct = Math.round((validations.filter((v) => v.passed).length / validations.length) * 100);

  const updateSec1 = <K extends keyof typeof b.sec1>(key: K, val: (typeof b.sec1)[K]) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      banbeis: {
        ...prev.banbeis,
        sec1: { ...prev.banbeis.sec1, [key]: val },
      },
    }));
  };

  const updateSec2 = <K extends keyof typeof b.sec2>(key: K, val: (typeof b.sec2)[K]) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      banbeis: {
        ...prev.banbeis,
        sec2: { ...prev.banbeis.sec2, [key]: val },
      },
    }));
  };

  const updateSec3 = <K extends keyof typeof b.sec3>(key: K, val: (typeof b.sec3)[K]) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      banbeis: {
        ...prev.banbeis,
        sec3: { ...prev.banbeis.sec3, [key]: val },
      },
    }));
  };

  const updateSec4 = <K extends keyof typeof b.sec4>(key: K, val: (typeof b.sec4)[K]) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      banbeis: {
        ...prev.banbeis,
        sec4: { ...prev.banbeis.sec4, [key]: val },
      },
    }));
  };

  const updateStaffField = (id: string, patch: Partial<StaffMember>) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      staff: prev.staff.map((st) => (st.id === id ? { ...st, ...patch } : st)),
    }));
  };

  const updateStudentField = (id: string, patch: Partial<Student>) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      students: prev.students.map((st) => (st.id === id ? { ...st, ...patch } : st)),
    }));
  };

  const handleSyncFromSchool = () => {
    if (readOnly) return;
    const nowLabel = new Date().toISOString().slice(0, 16).replace('T', ' ');
    onUpdate((prev) => ({
      ...prev,
      banbeis: {
        ...prev.banbeis,
        lastSyncedAt: nowLabel,
        sec1: {
          ...prev.banbeis.sec1,
          nameEnBlock: prev.branding.name.toUpperCase(),
        },
        sec4: {
          ...prev.banbeis.sec4,
          usesDigitalHajira: true,
          digitalHajiraFor: 'Both',
          libraryTextbooksCount: Math.max(
            prev.banbeis.sec4.libraryTextbooksCount,
            bridge.libraryStats.totalCatalogBooks
          ),
        },
      },
    }));
    setSyncNotice(
      lang === 'en'
        ? `Live campus records synced at ${nowLabel} (EIIN ${state.branding.eiin})`
        : `লাইভ ক্যাম্পাস ডেটা সিংক সম্পন্ন (${nowLabel}) · EIIN ${state.branding.eiin}`
    );
  };

  const handleExportJson = () => {
    const payload = {
      generatedBy: 'CampusFlow BANBEIS 2026 Reporting Bridge',
      portalUrl: 'https://esurvey.ieims.banbeis.gov.bd',
      eiin: state.branding.eiin,
      institutionNameEn: b.sec1.nameEnBlock,
      institutionNameBn: b.sec1.nameBn,
      surveyWindow: '01 Oct 2026 - 31 Oct 2026',
      referenceCutOff: 'September 2026 (Age on 01/01/2026)',
      validationSummary: validations,
      autoAggregatedTables: {
        sec1_3_21_staff: bridge.staffTotals,
        sec2_1_levels: bridge.sec21Levels,
        sec2_2_classGroup: bridge.sec22Rows,
        sec2_5_sections: bridge.sec25Sections,
        sec2_24_religion: bridge.sec224Religion,
        sec2_38_agesOnJan1_2026: bridge.sec238Ages,
        sec2_40_guardianOccupation: bridge.sec240Occupations,
        sec3_2_vacancies: bridge.sec32Vacancies,
      },
      manualAndSurveyData: b,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BANBEIS_2026_EIIN_${state.branding.eiin}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredHelplines = useMemo(() => {
    const q = helplineQuery.trim().toLowerCase();
    if (!q) return UITRCE_DISTRICT_HELPLINE;
    return UITRCE_DISTRICT_HELPLINE.filter(
      (h) =>
        h.district.toLowerCase().includes(q) ||
        h.name.toLowerCase().includes(q) ||
        h.station.toLowerCase().includes(q) ||
        h.mobile.includes(q)
    );
  }, [helplineQuery]);

  const tabItems: Array<{ id: BanbeisTab; en: string; bn: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'sync', en: 'Validation & Sync', bn: 'যাচাই ও সিংক', icon: ShieldCheck },
    { id: 'sec1', en: 'Sec 1: Basic & SMC', bn: 'সেকশন ১: মৌলিক ও কমিটি', icon: Building2 },
    { id: 'sec2', en: 'Sec 2: Students', bn: 'সেকশন ২: শিক্ষার্থী', icon: Users },
    { id: 'sec3', en: 'Sec 3: Staff (3.1–3.8)', bn: 'সেকশন ৩: শিক্ষক-কর্মচারী', icon: GraduationCap },
    { id: 'sec4', en: 'Sec 4: Misc 1–3', bn: 'সেকশন ৪: বিবিধ ১–৩', icon: Wrench },
    { id: 'guide', en: 'Portal & 64-Dist Helpline', bn: 'পোর্টাল ও ৬৪ জেলা হেল্পলাইন', icon: HelpCircle },
  ];

  const yesNoSelect = (val: boolean, onChange: (v: boolean) => void) => (
    <select
      disabled={readOnly}
      value={val ? 'yes' : 'no'}
      onChange={(e) => onChange(e.target.value === 'yes')}
      className={inputCls}
    >
      <option value="yes">{lang === 'en' ? 'Yes (হ্যাঁ-১)' : 'হ্যাঁ (১)'}</option>
      <option value="no">{lang === 'en' ? 'No (না-২)' : 'না (২)'}</option>
    </select>
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title={lang === 'en' ? 'BANBEIS Annual Survey 2026 — Reporting Bridge' : 'ব্যানবেইস বার্ষিক শিক্ষা জরিপ ২০২৬ — রিপোর্টিং ব্রিজ'}
        subtitle={
          lang === 'en'
            ? 'Live synchronization from Students, Staff, Digital Hajira, Exams & Library into official BANBEIS 2026 School Survey tables with cross-validation guard.'
            : 'শিক্ষার্থী, শিক্ষক, ডিজিটাল হাজিরা, পরীক্ষা ও লাইব্রেরি থেকে স্বয়ংক্রিয়ভাবে ব্যানবেইস ২০২৬ স্কুল জরিপের ছক তৈরি ও প্রি-সাবমিশন ক্রস-ভ্যালিডেশন।'
        }
        actions={
          <>
            {!readOnly && (
              <button type="button" onClick={handleSyncFromSchool} className={secondaryBtnCls}>
                <RefreshCw className="h-4 w-4" />
                {lang === 'en' ? 'Sync Live Data' : 'লাইভ ডেটা সিংক'}
              </button>
            )}
            <button type="button" onClick={handleExportJson} className={secondaryBtnCls}>
              <Download className="h-4 w-4" />
              {lang === 'en' ? 'Export JSON' : 'JSON ডাউনলোড'}
            </button>
            <button type="button" onClick={() => setPrintOpen(true)} className={primaryBtnCls}>
              <Printer className="h-4 w-4" />
              {lang === 'en' ? 'Print Hardcopy Draft' : 'হার্ডকপি প্রিন্ট'}
            </button>
          </>
        }
      />

      {syncNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900 flex items-center justify-between gap-3">
          <span>{syncNotice}</span>
          <button
            type="button"
            onClick={() => setSyncNotice('')}
            className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Panel className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {lang === 'en' ? 'Survey Readiness' : 'জরিপ প্রস্তুতি স্কোর'}
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">{readinessPct}%</span>
            <span className="text-xs text-slate-500 font-mono">
              {passedBlockers}/{blockers.length} blockers OK
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--brand)] transition-all"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </Panel>

        <Panel className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {lang === 'en' ? 'Auto-Synced Students (Sec 2)' : 'অটো-সিংকড শিক্ষার্থী (সেকশন ২)'}
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {bridge.sec21Levels.grandTotal}{' '}
            <span className="text-sm font-normal text-slate-500">
              ({bridge.sec21Levels.grandFemale} {lang === 'en' ? 'Girls' : 'ছাত্রী'})
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Lower Sec: {bridge.sec21Levels.lowerSecondaryTotal} · Sec: {bridge.sec21Levels.secondaryTotal}
          </div>
        </Panel>

        <Panel className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {lang === 'en' ? 'Working Staff (1.3.21 == 3.1)' : 'কর্মরত স্টাফ (১.৩.২১ == ৩.১)'}
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {bridge.staffTotals.teachingTotal + bridge.staffTotals.nonTeachingTotal}{' '}
            <span className="text-sm font-normal text-slate-500">
              ({bridge.staffTotals.teachingTotal} Teach · {bridge.staffTotals.nonTeachingTotal} Non)
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            MPO: {bridge.staffTotals.mpoTeachingTotal + bridge.staffTotals.mpoNonTeachingTotal} · Trained: {bridge.staffTotals.trainedTotal}
          </div>
        </Panel>

        <Panel className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {lang === 'en' ? 'Official Survey Window' : 'সরকারি জরিপের সময়কাল'}
          </div>
          <div className="mt-1.5 text-base font-bold text-slate-900">01 Oct – 31 Oct 2026</div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            Cut-off: Sept 2026 · Age: 01/01/2026
          </div>
        </Panel>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 pb-2">
        {tabItems.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition ${
                active
                  ? 'bg-[var(--brand)] text-white font-semibold'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{lang === 'en' ? t.en : t.bn}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: VALIDATION & LIVE BRIDGE GUARD */}
      {tab === 'sync' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Panel className="p-5 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {lang === 'en' ? 'BANBEIS Portal Pre-Submission Validation Guard' : 'ব্যানবেইস পোর্টাল সাবমিশন-পূর্ব ক্রস-ভ্যালিডেশন গার্ড'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === 'en'
                    ? 'Checks exact cross-table equations that block Save & Final Submit on esurvey.ieims.banbeis.gov.bd.'
                    : 'যেসব যোগফলের গরমিল থাকলে ব্যানবেইস সার্ভারে Save বাটন হাইড থাকে, তা আগে থেকেই যাচাই করা হচ্ছে।'}
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 shrink-0">
                Last Sync: {b.lastSyncedAt}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {validations.map((item) => (
                <div key={item.id} className="py-3 flex items-start gap-3">
                  {item.passed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle
                      className={`h-5 w-5 shrink-0 mt-0.5 ${
                        item.severity === 'blocker' ? 'text-rose-600' : 'text-amber-500'
                      }`}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-slate-900">
                        {lang === 'en' ? item.titleEn : item.titleBn}
                      </span>
                      <span className="text-xs font-mono text-slate-400">· {item.section}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{item.detail}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{item.ruleRef}</div>
                  </div>
                  <div
                    className={`text-xs font-semibold shrink-0 ${
                      item.passed
                        ? 'text-emerald-700'
                        : item.severity === 'blocker'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {item.passed ? (lang === 'en' ? 'PASS' : 'সঠিক') : item.severity === 'blocker' ? 'BLOCKER' : 'CHECK'}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'en' ? 'Live Module Data Sources' : 'কোন মডিউল থেকে কী তথ্য আসছে'}
            </h3>
            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <div className="font-semibold text-slate-800">1. School Branding → Sec 1.1</div>
                <div className="text-slate-600 mt-1">
                  EIIN <span className="font-mono font-semibold">{state.branding.eiin}</span>, Block English Name, Phone, Email auto-linked.
                </div>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <div className="font-semibold text-slate-800">2. Students Roster → Sec 2.1–2.43</div>
                <div className="text-slate-600 mt-1">
                  {bridge.activeStudents.length} active students auto-grouped by Class, Section, Religion, Special Needs, Guardian Occupation & exact Age on 01/01/2026.
                </div>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <div className="font-semibold text-slate-800">3. Digital Hajira → Sec 2.2 & 4.3.9</div>
                <div className="text-slate-600 mt-1">
                  Present-on-survey-day count synced from latest attendance sheet ({bridge.latestAttendanceDate}).
                </div>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <div className="font-semibold text-slate-800">4. Teachers & HR → Sec 1.3.21 & 3.1–3.7</div>
                <div className="text-slate-600 mt-1">
                  {bridge.workingStaff.length} working staff with NID, NTRCA, Index, Degree & Approved vs Vacant calculation.
                </div>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <div className="font-semibold text-slate-800">5. Library & ECA → Sec 4.8, 4.9.30, 4.11</div>
                <div className="text-slate-600 mt-1">
                  {state.books.length} library titles ({bridge.libraryStats.totalCatalogBooks} copies), {state.bookLoans.length} loans, {state.ecaClubs.length} ECA clubs synced.
                </div>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* TAB 2: SECTION 1 — BASIC, MANAGEMENT, COMMITTEE, BUILDINGS & LAND */}
      {tab === 'sec1' && (
        <div className="space-y-6">
          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              ১.১ সাধারণ তথ্য ও ঠিকানা (Basic Institution Profile & Location)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ১.১.১ বাংলা নাম (অভ্র / Nikosh ইউনিকোড) *
                </label>
                <input
                  disabled={readOnly}
                  value={b.sec1.nameBn}
                  onChange={(e) => updateSec1('nameBn', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ১.১.১ ইংরেজি নাম (BLOCK LETTERS) *
                </label>
                <input
                  disabled={readOnly}
                  value={b.sec1.nameEnBlock}
                  onChange={(e) => updateSec1('nameEnBlock', e.target.value.toUpperCase())}
                  className={`${inputCls} font-mono uppercase`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  EIIN · অক্ষাংশ (Lat) · দ্রাঘিমাংশ (Lon)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input disabled value={state.branding.eiin} className={`${inputCls} bg-slate-50 font-mono`} />
                  <input
                    disabled={readOnly}
                    value={b.sec1.latitude}
                    onChange={(e) => updateSec1('latitude', e.target.value)}
                    placeholder="Lat"
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.longitude}
                    onChange={(e) => updateSec1('longitude', e.target.value)}
                    placeholder="Lon"
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">গ্রাম/হোল্ডিং ও রোড</label>
                <input
                  disabled={readOnly}
                  value={b.sec1.villageOrHolding}
                  onChange={(e) => updateSec1('villageOrHolding', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ডাকঘর ও পোস্ট কোড</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    disabled={readOnly}
                    value={b.sec1.postOffice}
                    onChange={(e) => updateSec1('postOffice', e.target.value)}
                    className={inputCls}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.postCode}
                    onChange={(e) => updateSec1('postCode', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ওয়ার্ড নং (সংখ্যায়) ও মৌজা *</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    disabled={readOnly}
                    value={b.sec1.wardNo}
                    onChange={(e) => updateSec1('wardNo', e.target.value.replace(/\D/g, ''))}
                    placeholder="03"
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.mouza}
                    onChange={(e) => updateSec1('mouza', e.target.value)}
                    className={`${inputCls} col-span-2`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">উপজেলা/থানা · জেলা · বিভাগ</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    disabled={readOnly}
                    value={b.sec1.upazila}
                    onChange={(e) => updateSec1('upazila', e.target.value)}
                    className={inputCls}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.district}
                    onChange={(e) => updateSec1('district', e.target.value)}
                    className={inputCls}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.division}
                    onChange={(e) => updateSec1('division', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.১.৩ নির্বাচনী এলাকা ও জাতীয় নম্বর</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    disabled={readOnly}
                    value={b.sec1.constituencyName}
                    onChange={(e) => updateSec1('constituencyName', e.target.value)}
                    className={inputCls}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.constituencyNo}
                    onChange={(e) => updateSec1('constituencyNo', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">বিকল্প মোবাইল ও ওয়েবসাইট</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    disabled={readOnly}
                    value={b.sec1.altMobile}
                    onChange={(e) => updateSec1('altMobile', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    disabled={readOnly}
                    value={b.sec1.website}
                    onChange={(e) => updateSec1('website', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              ১.২ ও ১.৩ প্রতিষ্ঠান, গ্রুপ, ব্যবস্থাপনা ও বিগত ৩ বছরের শিক্ষার্থী (1.2–1.3)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.২.১ প্রতিষ্ঠানের ধরন</label>
                <select
                  disabled={readOnly}
                  value={b.sec1.institutionType}
                  onChange={(e) => updateSec1('institutionType', e.target.value as typeof b.sec1.institutionType)}
                  className={inputCls}
                >
                  <option value="School">School (স্কুল-১)</option>
                  <option value="College">College (কলেজ-২)</option>
                  <option value="School & College">School & College (স্কুল এন্ড কলেজ-৩)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.২.২ প্রতিষ্ঠানের স্তর</label>
                <select
                  disabled={readOnly}
                  value={b.sec1.level}
                  onChange={(e) => updateSec1('level', e.target.value as typeof b.sec1.level)}
                  className={inputCls}
                >
                  <option value="Lower Secondary">নিম্ন মাধ্যমিক (৬ষ্ঠ–৮ম)</option>
                  <option value="Secondary">মাধ্যমিক (৬ষ্ঠ–১০ম)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.২.৫ প্রতিষ্ঠার তারিখ</label>
                <input
                  disabled={readOnly}
                  type="date"
                  value={b.sec1.estDate}
                  onChange={(e) => updateSec1('estDate', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.২.৬ ইংরেজি ভার্সন</label>
                {yesNoSelect(b.sec1.hasEnglishVersion, (v) => updateSec1('hasEnglishVersion', v))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3.5 bg-slate-50/60">
              <div className="text-xs font-semibold text-slate-800 mb-2">
                ১.২.৩ মাধ্যমিক গ্রুপ/বিভাগ * (কমপক্ষে একটি নির্বাচিত না থাকলে শিক্ষার্থী ১–৬ ট্যাব আনলক হয় না)
              </div>
              <div className="flex flex-wrap gap-4">
                {(['Humanities', 'Science', 'Business Studies'] as const).map((grp) => {
                  const checked = b.sec1.groups.includes(grp);
                  return (
                    <label key={grp} className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer">
                      <input
                        disabled={readOnly}
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...b.sec1.groups, grp]
                            : b.sec1.groups.filter((g) => g !== grp);
                          updateSec1('groups', next);
                        }}
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      <span>
                        {grp === 'Humanities' ? 'মানবিক (Humanities)' : grp === 'Science' ? 'বিজ্ঞান (Science)' : 'ব্যবসায় শিক্ষা (Business)'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৩.১ ব্যবস্থাপনার ধরন</label>
                <select
                  disabled={readOnly}
                  value={b.sec1.managementType}
                  onChange={(e) => updateSec1('managementType', e.target.value)}
                  className={inputCls}
                >
                  {['সরকারি', 'বেসরকারি', 'স্থানীয় সরকার', 'স্বায়ত্তশাসিত', 'খ্রিস্টান মিশনারি', 'ক্যান্টনমেন্ট বোর্ড', 'এনজিও', 'অন্যান্য'].map(
                    (m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৩.৩ শিক্ষার্থীর ধরন</label>
                <select
                  disabled={readOnly}
                  value={b.sec1.studentGenderType}
                  onChange={(e) => updateSec1('studentGenderType', e.target.value as typeof b.sec1.studentGenderType)}
                  className={inputCls}
                >
                  <option value="Co-Ed Combined">সহশিক্ষা একত্রে</option>
                  <option value="Co-Ed Separate">সহশিক্ষা আলাদা</option>
                  <option value="Boys">বালক</option>
                  <option value="Girls">বালিকা</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৩.১০ ডাবল শিফট</label>
                {yesNoSelect(b.sec1.hasDoubleShift, (v) => updateSec1('hasDoubleShift', v))}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৩.১২ এমপিওভুক্ত কি?</label>
                {yesNoSelect(b.sec1.isMpo, (v) => updateSec1('isMpo', v))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                ১.৩.২০ বিগত তিন বছরের শিক্ষার্থী সংখ্যা (পূর্বের জরিপের রেফারেন্স)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-slate-200 rounded-lg">
                  <thead className="bg-slate-50 text-xs text-slate-600">
                    <tr>
                      <th className="text-left px-3 py-2 border-b">স্তর</th>
                      <th className="text-right px-3 py-2 border-b">২০২৫</th>
                      <th className="text-right px-3 py-2 border-b">২০২৪</th>
                      <th className="text-right px-3 py-2 border-b">২০২৩</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium">নিম্ন মাধ্যমিক (৬ষ্ঠ–৮ম)</td>
                      <td className="px-3 py-1.5 text-right">
                        <input
                          disabled={readOnly}
                          type="number"
                          value={b.sec1.hist2025LowerSec}
                          onChange={(e) => updateSec1('hist2025LowerSec', Number(e.target.value))}
                          className="w-20 text-right border border-slate-200 rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <input
                          disabled={readOnly}
                          type="number"
                          value={b.sec1.hist2024LowerSec}
                          onChange={(e) => updateSec1('hist2024LowerSec', Number(e.target.value))}
                          className="w-20 text-right border border-slate-200 rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <input
                          disabled={readOnly}
                          type="number"
                          value={b.sec1.hist2023LowerSec}
                          onChange={(e) => updateSec1('hist2023LowerSec', Number(e.target.value))}
                          className="w-20 text-right border border-slate-200 rounded px-2 py-1"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans font-medium">মাধ্যমিক (৯ম–১০ম)</td>
                      <td className="px-3 py-1.5 text-right">
                        <input
                          disabled={readOnly}
                          type="number"
                          value={b.sec1.hist2025Sec}
                          onChange={(e) => updateSec1('hist2025Sec', Number(e.target.value))}
                          className="w-20 text-right border border-slate-200 rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <input
                          disabled={readOnly}
                          type="number"
                          value={b.sec1.hist2024Sec}
                          onChange={(e) => updateSec1('hist2024Sec', Number(e.target.value))}
                          className="w-20 text-right border border-slate-200 rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <input
                          disabled={readOnly}
                          type="number"
                          value={b.sec1.hist2023Sec}
                          onChange={(e) => updateSec1('hist2023Sec', Number(e.target.value))}
                          className="w-20 text-right border border-slate-200 rounded px-2 py-1"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              ১.৪ কমিটি, যৌন হয়রানি প্রতিরোধ ও এন্টি-বুলিং নীতিমালা ২০২৩ (1.4.1–1.4.15)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.১ কমিটির ধরন</label>
                <select
                  disabled={readOnly}
                  value={b.sec1.committeeType}
                  onChange={(e) => updateSec1('committeeType', e.target.value as typeof b.sec1.committeeType)}
                  className={inputCls}
                >
                  <option value="Managing Committee">ম্যানেজিং কমিটি</option>
                  <option value="Governing Body">গভর্নিং বডি</option>
                  <option value="Adhoc Committee">এডহক কমিটি</option>
                  <option value="Executive Committee">নির্বাহী কমিটি</option>
                  <option value="N/A">প্রযোজ্য নয়</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.৪ সদস্য (মোট / নারী)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    disabled={readOnly}
                    type="number"
                    value={b.sec1.committeeTotal}
                    onChange={(e) => updateSec1('committeeTotal', Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    disabled={readOnly}
                    type="number"
                    value={b.sec1.committeeFemale}
                    onChange={(e) => updateSec1('committeeFemale', Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.৬ ও ১.৪.৭ ২০২৫ সভা (কমিটি / PTA)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    disabled={readOnly}
                    type="number"
                    value={b.sec1.committeeMeetings2025}
                    onChange={(e) => updateSec1('committeeMeetings2025', Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    disabled={readOnly}
                    type="number"
                    value={b.sec1.ptaMeetings2025}
                    onChange={(e) => updateSec1('ptaMeetings2025', Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.৩ মেয়াদ উত্তীর্ণ তারিখ</label>
                <input
                  disabled={readOnly}
                  type="date"
                  value={b.sec1.committeeExpiryDate}
                  onChange={(e) => updateSec1('committeeExpiryDate', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.১০ যৌন হয়রানি প্রতিরোধ কমিটি *</label>
                {yesNoSelect(b.sec1.hasSexualHarassmentCommittee, (v) => updateSec1('hasSexualHarassmentCommittee', v))}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.১৩ বুলিং প্রতিরোধ কমিটি</label>
                {yesNoSelect(b.sec1.hasAntiBullyingCommittee, (v) => updateSec1('hasAntiBullyingCommittee', v))}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.১৪ মাসিক এন্টি-বুলিং সেমিনার</label>
                {yesNoSelect(b.sec1.monthlyAntiBullyingSeminar, (v) => updateSec1('monthlyAntiBullyingSeminar', v))}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">১.৪.১৫ "এন্টি বুলিং ডে" পালন *</label>
                {yesNoSelect(b.sec1.observesAntiBullyingDay, (v) => updateSec1('observesAntiBullyingDay', v))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                ১.৪.৮ কমিটির সভায় আলোচিত বিষয়সমূহ
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {SMC_AGENDA_OPTIONS.slice(0, 12).map((ag) => {
                  const checked = b.sec1.smcAgendas.includes(ag);
                  return (
                    <label key={ag} className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                      <input
                        disabled={readOnly}
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...b.sec1.smcAgendas, ag]
                            : b.sec1.smcAgendas.filter((x) => x !== ag);
                          updateSec1('smcAgendas', next);
                        }}
                        className="accent-[var(--brand)]"
                      />
                      <span className="truncate">{ag}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              ১.৫ ভবন ও ১.৬ জমি সংক্রান্ত তথ্য (শতাংশ / বর্গফুট)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-slate-200">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="text-left px-3 py-2">ভবনের নাম</th>
                    <th className="text-right px-3 py-2">ফাউন্ডেশন (তলা)</th>
                    <th className="text-right px-3 py-2">নির্মিত (তলা)</th>
                    <th className="text-right px-3 py-2">আয়তন (বর্গফুট)</th>
                    <th className="text-right px-3 py-2">নির্মাণ বছর</th>
                    <th className="text-left px-3 py-2">ধরন / অবস্থা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {b.sec1.buildings.map((bld) => (
                    <tr key={bld.id}>
                      <td className="px-3 py-2 font-sans font-medium">{bld.name}</td>
                      <td className="px-3 py-2 text-right">{bld.foundationFloors}</td>
                      <td className="px-3 py-2 text-right">{bld.constructedFloors}</td>
                      <td className="px-3 py-2 text-right">{bld.totalSqFt.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right">{bld.builtYear}</td>
                      <td className="px-3 py-2 font-sans">{bld.structureType} · {bld.condition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">দখল স্বত্বে জমি (শতাংশ)</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec1.landOwnDecimal}
                  onChange={(e) => updateSec1('landOwnDecimal', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">প্রতিষ্ঠানের ভবন (শতাংশ)</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec1.landBuildingDecimal}
                  onChange={(e) => updateSec1('landBuildingDecimal', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">খেলার মাঠ (শতাংশ)</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec1.landPlaygroundDecimal}
                  onChange={(e) => updateSec1('landPlaygroundDecimal', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">বাগান/অন্যান্য (শতাংশ)</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec1.landGardenDecimal}
                  onChange={(e) => updateSec1('landGardenDecimal', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">মোট কক্ষ সংখ্যা (১.৫.৬)</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec1.totalRooms}
                  onChange={(e) => updateSec1('totalRooms', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* TAB 3: SECTION 2 — AUTO-SYNCED STUDENT MATRICES */}
      {tab === 'sec2' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'overview', label: '২.১–২.৫ স্তর, শ্রেণি, শাখা ও বিষয়' },
              { id: 'religion', label: '২.২৪ ধর্ম ও ২.২৯ বিশেষ চাহিদা' },
              { id: 'age', label: '২.৩৮ বয়স (০১/০১/২০২৬)' },
              { id: 'occupation', label: '২.৪০ অভিভাবকের পেশা' },
              { id: 'results', label: '২.৪৮–২.৫০ বার্ষিক ও বোর্ড ফলাফল' },
              { id: 'roster', label: 'শিক্ষার্থী ব্যানবেইস ট্যাগ এডিটর' },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSec2Table(sub.id as typeof sec2Table)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer transition ${
                  sec2Table === sub.id
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-slate-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {sec2Table === 'overview' && (
            <div className="space-y-5">
              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  ২.১ স্তরভিত্তিক ও ২.২ শ্রেণি-বিভাগভিত্তিক শিক্ষার্থী সংখ্যা ২০২৬ (অটো-সিংকড)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border border-slate-200">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="text-left px-3 py-2 border-b">স্তর / শ্রেণি</th>
                        <th className="text-left px-3 py-2 border-b">বিভাগ</th>
                        <th className="text-right px-3 py-2 border-b">মোট</th>
                        <th className="text-right px-3 py-2 border-b">ছাত্রী</th>
                        <th className="text-right px-3 py-2 border-b">উপবৃত্তি</th>
                        <th className="text-right px-3 py-2 border-b">মেধাবৃত্তি</th>
                        <th className="text-right px-3 py-2 border-b">ইংরেজি ভার্সন</th>
                        <th className="text-right px-3 py-2 border-b">জরিপের দিন উপস্থিত</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {bridge.sec22Rows.map((row, idx) => (
                        <tr key={`${row.className}-${row.group}-${idx}`}>
                          <td className="px-3 py-2 font-sans font-medium text-slate-900">{row.className}</td>
                          <td className="px-3 py-2 font-sans text-slate-600">{row.group}</td>
                          <td className="px-3 py-2 text-right font-semibold">{row.total}</td>
                          <td className="px-3 py-2 text-right">{row.female}</td>
                          <td className="px-3 py-2 text-right">{row.stipendTotal}</td>
                          <td className="px-3 py-2 text-right">{row.meritTotal}</td>
                          <td className="px-3 py-2 text-right">{row.englishVerTotal}</td>
                          <td className="px-3 py-2 text-right">{row.presentSurveyDayTotal}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 font-bold text-slate-900">
                        <td className="px-3 py-2 font-sans" colSpan={2}>সর্বমোট (২.১ ও ২.২ মিল)</td>
                        <td className="px-3 py-2 text-right">{bridge.sec21Levels.grandTotal}</td>
                        <td className="px-3 py-2 text-right">{bridge.sec21Levels.grandFemale}</td>
                        <td className="px-3 py-2 text-right">{bridge.sec22Rows.reduce((s, r) => s + r.stipendTotal, 0)}</td>
                        <td className="px-3 py-2 text-right">{bridge.sec22Rows.reduce((s, r) => s + r.meritTotal, 0)}</td>
                        <td className="px-3 py-2 text-right">{bridge.sec22Rows.reduce((s, r) => s + r.englishVerTotal, 0)}</td>
                        <td className="px-3 py-2 text-right">{bridge.sec22Rows.reduce((s, r) => s + r.presentSurveyDayTotal, 0)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Panel>

              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">২.৫ সেকশনভিত্তিক ও ২.৪৩ বিষয়ভিত্তিক শিক্ষার্থী</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left px-2.5 py-2">সেকশন</th>
                          {BANBEIS_CLASSES.map((c) => (
                            <th key={c} className="text-right px-2.5 py-2">{c.replace('Class ', '')}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {BANBEIS_SECTIONS.slice(0, 4).map((sec) => (
                          <tr key={sec}>
                            <td className="px-2.5 py-1.5 font-sans font-medium">
                              Section {sec} ({BANBEIS_SECTION_BN[sec]})
                            </td>
                            {BANBEIS_CLASSES.map((c) => (
                              <td key={c} className="px-2.5 py-1.5 text-right">{bridge.sec25Sections[sec][c]}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left px-2.5 py-2">২.৪৩ বিষয়</th>
                          {BANBEIS_CLASSES.map((c) => (
                            <th key={c} className="text-right px-2.5 py-2">{c.replace('Class ', '')}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {bridge.sec243Subjects.map((sub) => (
                          <tr key={sub.subject}>
                            <td className="px-2.5 py-1.5 font-sans">{sub.subject}</td>
                            {BANBEIS_CLASSES.map((c) => (
                              <td key={c} className="px-2.5 py-1.5 text-right">{sub.byClass[c].total}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </Panel>
            </div>
          )}

          {sec2Table === 'religion' && (
            <div className="space-y-5">
              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">২.২৪ ধর্মভিত্তিক শিক্ষার্থী তথ্য ২০২৬</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border border-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="text-left px-3 py-2">ধর্ম</th>
                        {BANBEIS_CLASSES.map((c) => (
                          <th key={c} className="text-right px-3 py-2">{c} (মোট/ছাত্রী)</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {BANBEIS_RELIGIONS.map((rel) => (
                        <tr key={rel}>
                          <td className="px-3 py-2 font-sans font-medium">{rel}</td>
                          {BANBEIS_CLASSES.map((c) => (
                            <td key={c} className="px-3 py-2 text-right">
                              {bridge.sec224Religion[rel][c].total} / {bridge.sec224Religion[rel][c].female}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>

              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">২.২৮–২.২৯ বিশেষ চাহিদাসম্পন্ন শিক্ষার্থী ও র‍্যাম্প সুবিধা</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">২.২৮.১ বিশেষ চাহিদাসম্পন্ন শিক্ষার্থী আছে?</label>
                    {yesNoSelect(b.sec2.hasSpecialNeedsFacility, (v) => updateSec2('hasSpecialNeedsFacility', v))}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">২.২৮.৩ বিল্ডিং-এ Ramp ব্যবস্থা আছে?</label>
                    {yesNoSelect(b.sec2.hasRamp, (v) => updateSec2('hasRamp', v))}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">২.২৮.২ প্রদত্ত সুবিধা</label>
                    <input
                      disabled={readOnly}
                      value={b.sec2.specialNeedsFacilities.join(', ')}
                      onChange={(e) =>
                        updateSec2(
                          'specialNeedsFacilities',
                          e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                        )
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
                {bridge.sec229SpecialNeeds.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="text-left px-3 py-2">ক্যাটাগরি</th>
                          {BANBEIS_CLASSES.map((c) => (
                            <th key={c} className="text-right px-3 py-2">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {bridge.sec229SpecialNeeds.map((row) => (
                          <tr key={row.category}>
                            <td className="px-3 py-2 font-sans">{row.category}</td>
                            {BANBEIS_CLASSES.map((c) => (
                              <td key={c} className="px-3 py-2 text-right">
                                {row.byClass[c].total} ({row.byClass[c].female}F)
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">কোনো বিশেষ চাহিদাসম্পন্ন শিক্ষার্থী চিহ্নিত নেই।</p>
                )}
              </Panel>
            </div>
          )}

          {sec2Table === 'age' && (
            <Panel className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                ২.৩৮ বয়সভিত্তিক শিক্ষার্থী সংখ্যা (জন্মতারিখ থেকে ০১/০১/২০২৬ তারিখের বয়স স্বয়ংক্রিয় হিসাবকৃত)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-2.5 py-2">শ্রেণি</th>
                      {AGE_BUCKETS.map((bk) => (
                        <th key={bk} className="text-right px-2.5 py-2">{bk} বছর</th>
                      ))}
                      <th className="text-right px-2.5 py-2">মোট</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {BANBEIS_CLASSES.map((cls) => {
                      const rowTot = AGE_BUCKETS.reduce((s, bk) => s + bridge.sec238Ages[cls][bk].total, 0);
                      return (
                        <tr key={cls}>
                          <td className="px-2.5 py-2 font-sans font-medium">{cls}</td>
                          {AGE_BUCKETS.map((bk) => (
                            <td key={bk} className="px-2.5 py-2 text-right">
                              {bridge.sec238Ages[cls][bk].total}
                            </td>
                          ))}
                          <td className="px-2.5 py-2 text-right font-bold">{rowTot}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {sec2Table === 'occupation' && (
            <Panel className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                ২.৪০ অভিভাবকের পেশা অনুযায়ী শিক্ষার্থী সংখ্যা ২০২৬ (১৫টি সরকারি ক্যাটাগরি)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-3 py-2">অভিভাবকের পেশা</th>
                      {BANBEIS_CLASSES.map((c) => (
                        <th key={c} className="text-right px-3 py-2">{c}</th>
                      ))}
                      <th className="text-right px-3 py-2">মোট</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {bridge.sec240Occupations.map((row) => {
                      const tot = BANBEIS_CLASSES.reduce((s, c) => s + row.byClass[c], 0);
                      return (
                        <tr key={row.occupation}>
                          <td className="px-3 py-1.5 font-sans font-medium">{row.occupation}</td>
                          {BANBEIS_CLASSES.map((c) => (
                            <td key={c} className="px-3 py-1.5 text-right">{row.byClass[c]}</td>
                          ))}
                          <td className="px-3 py-1.5 text-right font-bold">{tot}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {sec2Table === 'results' && (
            <div className="space-y-5">
              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  ২.৪৮ ডিসেম্বর ২০২৫ বার্ষিক পরীক্ষার ফলাফল ও ২.৪৯ জুনিয়র বৃত্তি ২০২৫
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border border-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="text-left px-3 py-2">শ্রেণি</th>
                        <th className="text-left px-3 py-2">বিভাগ</th>
                        <th className="text-right px-3 py-2">পরীক্ষার্থী (মোট/ছাত্রী)</th>
                        <th className="text-right px-3 py-2">উত্তীর্ণ (মোট/ছাত্রী)</th>
                        <th className="text-right px-3 py-2">অনুত্তীর্ণ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {b.sec2.historicalYear2025Result.map((r, idx) => (
                        <tr key={`${r.className}-${idx}`}>
                          <td className="px-3 py-2 font-sans font-medium">{r.className}</td>
                          <td className="px-3 py-2 font-sans">{r.group}</td>
                          <td className="px-3 py-2 text-right">{r.appearedTotal} / {r.appearedFemale}</td>
                          <td className="px-3 py-2 text-right text-emerald-700 font-semibold">{r.passedTotal} / {r.passedFemale}</td>
                          <td className="px-3 py-2 text-right">{r.failedTotal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">২.৪৯ জুনিয়র বৃত্তি পরীক্ষার্থী (মোট / ছাত্রী)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        disabled={readOnly}
                        type="number"
                        value={b.sec2.juniorScholarshipAppearedTotal}
                        onChange={(e) => updateSec2('juniorScholarshipAppearedTotal', Number(e.target.value))}
                        className={`${inputCls} font-mono`}
                      />
                      <input
                        disabled={readOnly}
                        type="number"
                        value={b.sec2.juniorScholarshipAppearedFemale}
                        onChange={(e) => updateSec2('juniorScholarshipAppearedFemale', Number(e.target.value))}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">ট্যালেন্টপুল (মোট / ছাত্রী)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        disabled={readOnly}
                        type="number"
                        value={b.sec2.juniorScholarshipTalentpoolTotal}
                        onChange={(e) => updateSec2('juniorScholarshipTalentpoolTotal', Number(e.target.value))}
                        className={`${inputCls} font-mono`}
                      />
                      <input
                        disabled={readOnly}
                        type="number"
                        value={b.sec2.juniorScholarshipTalentpoolFemale}
                        onChange={(e) => updateSec2('juniorScholarshipTalentpoolFemale', Number(e.target.value))}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">সাধারণ বৃত্তি (মোট / ছাত্রী)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        disabled={readOnly}
                        type="number"
                        value={b.sec2.juniorScholarshipGeneralTotal}
                        onChange={(e) => updateSec2('juniorScholarshipGeneralTotal', Number(e.target.value))}
                        className={`${inputCls} font-mono`}
                      />
                      <input
                        disabled={readOnly}
                        type="number"
                        value={b.sec2.juniorScholarshipGeneralFemale}
                        onChange={(e) => updateSec2('juniorScholarshipGeneralFemale', Number(e.target.value))}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>
                </div>
              </Panel>

              <Panel className="p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">২.৫০ বিভাগভিত্তিক এসএসসি বোর্ড পরীক্ষার ফলাফল ২০২৫</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border border-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="text-left px-3 py-2">পরীক্ষা ও বিভাগ</th>
                        <th className="text-right px-3 py-2">রেজি.</th>
                        <th className="text-right px-3 py-2">পরীক্ষার্থী</th>
                        <th className="text-right px-3 py-2">GPA ৫.০০</th>
                        <th className="text-right px-3 py-2">৪–৪.৯৯</th>
                        <th className="text-right px-3 py-2">৩.৫–৩.৯৯</th>
                        <th className="text-right px-3 py-2">অকৃতকার্য</th>
                        <th className="text-right px-3 py-2">মোট পাস</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {b.sec2.boardResults2025.map((br) => {
                        const totalPass = br.gpa5Total + br.gpa4Total + br.gpa35Total + br.gpa3Total + br.gpa2Total;
                        return (
                          <tr key={`${br.examName}-${br.group}`}>
                            <td className="px-3 py-2 font-sans font-medium">{br.examName} · {br.group}</td>
                            <td className="px-3 py-2 text-right">{br.registeredTotal} ({br.registeredFemale}F)</td>
                            <td className="px-3 py-2 text-right">{br.appearedTotal} ({br.appearedFemale}F)</td>
                            <td className="px-3 py-2 text-right font-bold text-emerald-700">{br.gpa5Total} ({br.gpa5Female}F)</td>
                            <td className="px-3 py-2 text-right">{br.gpa4Total}</td>
                            <td className="px-3 py-2 text-right">{br.gpa35Total}</td>
                            <td className="px-3 py-2 text-right text-rose-600">{br.failTotal}</td>
                            <td className="px-3 py-2 text-right font-semibold">{totalPass}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {sec2Table === 'roster' && (
            <Panel className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                শিক্ষার্থী ব্যানবেইস প্রোফাইল ট্যাগ এডিটর (সরাসরি ২.২–২.৪৩ ছকে প্রভাব ফেলে)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-2.5 py-2">শিক্ষার্থী</th>
                      <th className="text-left px-2.5 py-2">ধর্ম</th>
                      <th className="text-left px-2.5 py-2">অভিভাবকের পেশা</th>
                      <th className="text-left px-2.5 py-2">গ্রুপ</th>
                      <th className="text-left px-2.5 py-2">বিশেষ চাহিদা</th>
                      <th className="text-center px-2.5 py-2">উপবৃত্তি</th>
                      <th className="text-center px-2.5 py-2">ইংরেজি ভার্সন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bridge.activeStudents.map((st) => (
                      <tr key={st.id}>
                        <td className="px-2.5 py-1.5 font-medium">
                          {st.name} <span className="text-slate-400">({st.className})</span>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <select
                            disabled={readOnly}
                            value={st.religion || 'Islam'}
                            onChange={(e) => updateStudentField(st.id, { religion: e.target.value as Student['religion'] })}
                            className="border border-slate-200 rounded px-2 py-1"
                          >
                            {BANBEIS_RELIGIONS.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <select
                            disabled={readOnly}
                            value={st.guardianOccupation || 'অন্যান্য'}
                            onChange={(e) => updateStudentField(st.id, { guardianOccupation: e.target.value })}
                            className="border border-slate-200 rounded px-2 py-1"
                          >
                            {GUARDIAN_OCCUPATIONS.map((o) => (
                              <option key={o} value={o}>{o}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <select
                            disabled={readOnly}
                            value={st.group || 'General'}
                            onChange={(e) => updateStudentField(st.id, { group: e.target.value as Student['group'] })}
                            className="border border-slate-200 rounded px-2 py-1"
                          >
                            <option value="General">General</option>
                            <option value="Science">Science</option>
                            <option value="Humanities">Humanities</option>
                            <option value="Business Studies">Business Studies</option>
                          </select>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <select
                            disabled={readOnly}
                            value={st.specialNeeds || ''}
                            onChange={(e) => updateStudentField(st.id, { specialNeeds: e.target.value || undefined })}
                            className="border border-slate-200 rounded px-2 py-1 max-w-[140px]"
                          >
                            <option value="">নেই</option>
                            {SPECIAL_NEEDS_CATEGORIES.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2.5 py-1.5 text-center">
                          <input
                            disabled={readOnly}
                            type="checkbox"
                            checked={Boolean(st.stipend)}
                            onChange={(e) => updateStudentField(st.id, { stipend: e.target.checked })}
                            className="accent-[var(--brand)]"
                          />
                        </td>
                        <td className="px-2.5 py-1.5 text-center">
                          <input
                            disabled={readOnly}
                            type="checkbox"
                            checked={Boolean(st.englishVersion)}
                            onChange={(e) => updateStudentField(st.id, { englishVersion: e.target.checked })}
                            className="accent-[var(--brand)]"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </div>
      )}

      {/* TAB 4: SECTION 3 — STAFF 3.1–3.8 */}
      {tab === 'sec3' && (
        <div className="space-y-6">
          <Panel className="p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              ৩.১ কর্মরত টিচিং ও নন-টিচিং স্টাফ তালিকা (সরাসরি ১.৩.২১ এর সাথে ম্যাচিং)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="text-left px-2.5 py-2">নাম (ইংরেজি / বাংলা) *</th>
                    <th className="text-left px-2.5 py-2">ধরন ও পদবি *</th>
                    <th className="text-left px-2.5 py-2">বিষয় ও সর্বোচ্চ ডিগ্রি *</th>
                    <th className="text-left px-2.5 py-2">NID (১০/১৩/১৭ ডিজিট) *</th>
                    <th className="text-left px-2.5 py-2">NTRCA / Index</th>
                    <th className="text-left px-2.5 py-2">এমপিও / EFT</th>
                    <th className="text-left px-2.5 py-2">অবস্থা *</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.staff.map((st) => {
                    const nidLen = (st.nid || '').replace(/\D/g, '').length;
                    const nidOk = [10, 13, 17].includes(nidLen);
                    return (
                      <tr key={st.id}>
                        <td className="px-2.5 py-2">
                          <div className="font-semibold text-slate-900">{st.name}</div>
                          <input
                            disabled={readOnly}
                            value={st.nameBn || ''}
                            onChange={(e) => updateStaffField(st.id, { nameBn: e.target.value })}
                            placeholder="বাংলা নাম"
                            className="mt-1 border border-slate-200 rounded px-2 py-0.5 text-xs w-40"
                          />
                        </td>
                        <td className="px-2.5 py-2 space-y-1">
                          <select
                            disabled={readOnly}
                            value={st.staffCategory || 'Teaching'}
                            onChange={(e) =>
                              updateStaffField(st.id, { staffCategory: e.target.value as StaffMember['staffCategory'] })
                            }
                            className="border border-slate-200 rounded px-2 py-0.5 block w-full"
                          >
                            <option value="Teaching">টিচিং স্টাফ</option>
                            <option value="Non-Teaching">নন-টিচিং স্টাফ</option>
                          </select>
                          <div className="text-slate-600">{st.designation || st.role} ({st.gender || 'Male'})</div>
                        </td>
                        <td className="px-2.5 py-2 space-y-1">
                          <div className="font-medium">{st.subject || st.department}</div>
                          <select
                            disabled={readOnly}
                            value={st.highestDegree || 'Masters (Honours)'}
                            onChange={(e) => updateStaffField(st.id, { highestDegree: e.target.value })}
                            className="border border-slate-200 rounded px-2 py-0.5"
                          >
                            {['PhD', 'MPhil / MS', 'Masters (Honours)', 'Honours (4-Year)', 'Bachelor (Pass)', 'HSC / Alim'].map(
                              (deg) => (
                                <option key={deg} value={deg}>{deg}</option>
                              )
                            )}
                          </select>
                        </td>
                        <td className="px-2.5 py-2">
                          <input
                            disabled={readOnly}
                            value={st.nid || ''}
                            onChange={(e) => updateStaffField(st.id, { nid: e.target.value.replace(/\D/g, '') })}
                            className={`border rounded px-2 py-1 font-mono w-36 ${
                              nidOk ? 'border-slate-200' : 'border-rose-400 bg-rose-50'
                            }`}
                          />
                          <div className={`text-[10px] mt-0.5 ${nidOk ? 'text-slate-400' : 'text-rose-600'}`}>
                            {nidOk ? `${nidLen} digits OK` : '10/13/17 digits required'}
                          </div>
                        </td>
                        <td className="px-2.5 py-2 font-mono text-[11px]">
                          <div>{st.ntrcaRegNo || 'N/A'}</div>
                          <div className="text-slate-500">{st.indexNo || '-'}</div>
                        </td>
                        <td className="px-2.5 py-2">
                          <div>{st.mpoStatus || 'Non-MPO'}</div>
                          <div className="text-[11px] text-slate-500">{st.payrollEft ? 'EFT: Yes' : 'EFT: No'}</div>
                        </td>
                        <td className="px-2.5 py-2">
                          <select
                            disabled={readOnly}
                            value={st.currentCondition || 'Working'}
                            onChange={(e) =>
                              updateStaffField(st.id, {
                                currentCondition: e.target.value as StaffMember['currentCondition'],
                              })
                            }
                            className="border border-slate-200 rounded px-2 py-1"
                          >
                            <option value="Working">কর্মরত (Working)</option>
                            <option value="Retired">অবসরপ্রাপ্ত</option>
                            <option value="Transferred">বদলি</option>
                            <option value="Resigned">ইস্তফা</option>
                            <option value="Deceased">মৃত</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Panel className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                ৩.২ পদভিত্তিক অনুমোদিত, কর্মরত ও শূন্য পদ সংখ্যা (১.৩.২৫/২৬ থেকে স্বয়ংক্রিয়)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-2.5 py-2">পদ ও বিষয়</th>
                      <th className="text-right px-2.5 py-2">অনুমোদিত</th>
                      <th className="text-right px-2.5 py-2">কর্মরত (নারী)</th>
                      <th className="text-right px-2.5 py-2">এমপিও</th>
                      <th className="text-right px-2.5 py-2">শূন্য পদ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {bridge.sec32Vacancies.map((v) => (
                      <tr key={`${v.designation}-${v.subject}`}>
                        <td className="px-2.5 py-2 font-sans font-medium">
                          {v.designation} <span className="text-slate-400">({v.subject})</span>
                        </td>
                        <td className="px-2.5 py-2 text-right">{v.approvedTotal}</td>
                        <td className="px-2.5 py-2 text-right">{v.workingTotal} ({v.workingFemale})</td>
                        <td className="px-2.5 py-2 text-right">{v.mpoWorking}</td>
                        <td className={`px-2.5 py-2 text-right font-bold ${v.vacant > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
                          {v.vacant}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                ৩.৩ যোগ্যতা, ৩.৬ ইংরেজি/গণিত শিক্ষক ও ৩.৭–৩.৮ পুরস্কার ও প্রশিক্ষণ
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-3 py-1.5">৩.৩.১ সর্বোচ্চ শিক্ষাগত যোগ্যতা</th>
                      <th className="text-right px-3 py-1.5">মোট শিক্ষক</th>
                      <th className="text-right px-3 py-1.5">নারী</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {bridge.sec33Qualifications.map((q) => (
                      <tr key={q.label}>
                        <td className="px-3 py-1.5 font-sans">{q.label}</td>
                        <td className="px-3 py-1.5 text-right">{q.total}</td>
                        <td className="px-3 py-1.5 text-right">{q.female}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">৩.৬.১ রুটিন অনুযায়ী ইংরেজি শিক্ষক</label>
                  <input
                    disabled={readOnly}
                    type="number"
                    value={b.sec3.englishTeachersCount}
                    onChange={(e) => updateSec3('englishTeachersCount', Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">৩.৬.২ রুটিন অনুযায়ী গণিত শিক্ষক</label>
                  <input
                    disabled={readOnly}
                    type="number"
                    value={b.sec3.mathTeachersCount}
                    onChange={(e) => updateSec3('mathTeachersCount', Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৩.৮ শিক্ষক/প্রতিষ্ঠান অর্জন ও পুরস্কার নোট</label>
                <input
                  disabled={readOnly}
                  value={b.sec3.teacherAwardsNote}
                  onChange={(e) => updateSec3('teacherAwardsNote', e.target.value)}
                  className={inputCls}
                />
              </div>
            </Panel>
          </div>
        </div>
      )}

      {/* TAB 5: SECTION 4 — MISC 1, 2, 3 (4.1–4.12) */}
      {tab === 'sec4' && (
        <div className="space-y-6">
          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              বিবিধ ১: ৪.১–৪.৪ কম্পিউটার ল্যাব, মাল্টিমিডিয়া, আইসিটি, ডিজিটাল হাজিরা ও বিদ্যুৎ
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১.১ কম্পিউটার ল্যাব আছে?</label>
                {yesNoSelect(b.sec4.hasComputerLab, (v) => updateSec4('hasComputerLab', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১.৫ ICTD ডিজিটাল ল্যাব *</label>
                {yesNoSelect(b.sec4.hasIctdLab, (v) => updateSec4('hasIctdLab', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.২.২ মাল্টিমিডিয়া ক্লাসরুম সংখ্যা</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec4.multimediaRoomsCount}
                  onChange={(e) => updateSec4('multimediaRoomsCount', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৩.৮ শিক্ষক বাতায়ন সদস্য (মোট)</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec4.teacherPortalMembersTotal}
                  onChange={(e) => updateSec4('teacherPortalMembersTotal', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৩.৯ ডিজিটাল হাজিরা ব্যবহৃত হয়?</label>
                {yesNoSelect(b.sec4.usesDigitalHajira, (v) => updateSec4('usesDigitalHajira', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৩.১০ কাদের জন্য ডিজিটাল হাজিরা?</label>
                <select
                  disabled={readOnly}
                  value={b.sec4.digitalHajiraFor}
                  onChange={(e) => updateSec4('digitalHajiraFor', e.target.value as typeof b.sec4.digitalHajiraFor)}
                  className={inputCls}
                >
                  <option value="Both">শিক্ষার্থী ও স্টাফ উভয়</option>
                  <option value="Students">শুধু শিক্ষার্থী</option>
                  <option value="Staff">শুধু টিচিং ও নন-টিচিং স্টাফ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৩.১২ সিসি ক্যামেরা সংখ্যা</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec4.cctvCount}
                  onChange={(e) => updateSec4('cctvCount', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৩.১৫ ব্রডব্যান্ড ব্যান্ডউইথ (Mbps) *</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec4.bandwidthMbps}
                  onChange={(e) => updateSec4('bandwidthMbps', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              বিবিধ ১ (অবশিষ্ট): ৪.৫–৪.৮ অবকাঠামো, নিরাপদ পানি, ওয়াশ/টয়লেট (MHM) ও লাইব্রেরি
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৫.৫ শহীদ মিনার আছে? *</label>
                {yesNoSelect(b.sec1.hasShaheedMinar, (v) => updateSec1('hasShaheedMinar', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৬.৩ আর্সেনিক পরীক্ষা (নলকূপ)</label>
                {yesNoSelect(b.sec4.arsenicTested, (v) => updateSec4('arsenicTested', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৬.৮ ই-কোলাই (E. Coli) পরীক্ষা *</label>
                {yesNoSelect(b.sec4.eColiTested, (v) => updateSec4('eColiTested', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৭.৫.১ ছাত্রী টয়লেটে মাসিক ব্যবস্থাপনা *</label>
                {yesNoSelect(b.sec4.hasMenstrualHygiene, (v) => updateSec4('hasMenstrualHygiene', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৭.৬ ছাত্রীদের পৃথক টয়লেট সংখ্যা</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec4.separateGirlsToilets}
                  onChange={(e) => updateSec4('separateGirlsToilets', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৭.২২ কনটেইনমেন্ট সিস্টেম *</label>
                <select
                  disabled={readOnly}
                  value={b.sec4.toiletContainment}
                  onChange={(e) => updateSec4('toiletContainment', e.target.value as typeof b.sec4.toiletContainment)}
                  className={inputCls}
                >
                  <option value="Septic Tank">সেপটিক ট্যাংক</option>
                  <option value="Sewerage">সোয়ারেজ সিস্টেম</option>
                  <option value="Twin Pit">টুইন পিট</option>
                  <option value="Single Pit">একক পিট</option>
                  <option value="Open Drain">কোন কনটেইনমেন্ট নেই</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৭.২৩ সেপটিক ট্যাংক পরিষ্কারের হার *</label>
                <select
                  disabled={readOnly}
                  value={b.sec4.septicEmptyingFreq}
                  onChange={(e) => updateSec4('septicEmptyingFreq', e.target.value as typeof b.sec4.septicEmptyingFreq)}
                  className={inputCls}
                >
                  <option value="Once a year">বছরে একবার</option>
                  <option value="Every 2 years">দুই বছরে একবার</option>
                  <option value="Over 2 years">দুই বছরের অধিক সময়ে একবার</option>
                  <option value="Never">কখনই না</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৮.৩ ও ৬ লাইব্রেরি বই / মাসিক ইস্যু</label>
                <div className="text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  {b.sec4.libraryTextbooksCount + b.sec4.libraryReferenceCount} বই · {bridge.libraryStats.loansCount} ইস্যু (সিংকড)
                </div>
              </div>
            </div>
          </Panel>

          <Panel className="p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              বিবিধ ২ ও ৩: ৪.৯ শিক্ষাক্রম, ৪.১০ অডিট ও মামলা, ৪.১১ কমিউনিটি সার্ভিস, *৪.১২ দুর্যোগ
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৯.১২.১ সমাবেশ ও জাতীয় সংগীত</label>
                {yesNoSelect(b.sec4.regularAssemblyAndAnthem, (v) => updateSec4('regularAssemblyAndAnthem', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৯.১৬ পূর্ববর্তী বছর কার্যদিবস</label>
                <input
                  disabled={readOnly}
                  type="number"
                  value={b.sec4.lastYearWorkingDays}
                  onChange={(e) => updateSec4('lastYearWorkingDays', Number(e.target.value))}
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৯.৩৫ জীবন দক্ষতা (HIV/Sexuality Ed) *</label>
                {yesNoSelect(b.sec4.lifeSkillHivSexualityEd, (v) => updateSec4('lifeSkillHivSexualityEd', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৯.৩৭ One Child One Tree ২০২৫</label>
                {yesNoSelect(b.sec4.oneChildOneTreePlanted2025, (v) => updateSec4('oneChildOneTreePlanted2025', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১০.২ ডিআইএ (DIA) অডিট সম্পন্ন?</label>
                {yesNoSelect(b.sec4.diaAuditCompleted, (v) => updateSec4('diaAuditCompleted', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১০.২০ ১০+ দিন একনাগাড়ে অনুপস্থিত?</label>
                {yesNoSelect(b.sec4.hasTenDayAbsentStudents, (v) => updateSec4('hasTenDayAbsentStudents', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১১.১ স্কাউট / গাইড / কেবিনেট সদস্য</label>
                <div className="text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  Scout {b.sec4.communityScoutCount} · Guide {b.sec4.communityGirlGuideCount} · Cab {b.sec4.communityStudentCabinetCount}
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১২.২ তথ্য সংরক্ষণ পদ্ধতি</label>
                <select
                  disabled={readOnly}
                  value={b.sec4.recordStorageMode}
                  onChange={(e) => updateSec4('recordStorageMode', e.target.value as typeof b.sec4.recordStorageMode)}
                  className={inputCls}
                >
                  <option value="Both">ম্যানুয়েল ও সফটওয়্যার উভয়</option>
                  <option value="Digital/Software">ডিজিটাল/সফটওয়্যার</option>
                  <option value="Manual/Hardcopy">ম্যানুয়েল/হার্ডকপি</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">*৪.১২.৩ প্রতিষ্ঠান দুর্যোগপ্রবণ এলাকায়?</label>
                {yesNoSelect(b.sec4.isDisasterProneArea, (v) => updateSec4('isDisasterProneArea', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১২.১ দুর্যোগকালীন আশ্রয়কেন্দ্র?</label>
                {yesNoSelect(b.sec4.usedAsDisasterShelter, (v) => updateSec4('usedAsDisasterShelter', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.৯.২৩ জাতীয় শুদ্ধাচার কার্যক্রম</label>
                {yesNoSelect(b.sec4.shuddhacharActivity, (v) => updateSec4('shuddhacharActivity', v))}
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">৪.১০.২৫ SMC/PTA রেজিস্টার</label>
                {yesNoSelect(b.sec4.hasSmcPtaRegister, (v) => updateSec4('hasSmcPtaRegister', v))}
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* TAB 6: OFFICIAL PORTAL WORKFLOW & 64-DISTRICT UITRCE HELPLINE */}
      {tab === 'guide' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Panel className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-100 pb-2">
                <Globe className="h-4 w-4 text-[var(--brand)]" />
                <span>ব্যানবেইস অনলাইন পোর্টালে তথ্য জমার ধাপ (esurvey.ieims.banbeis.gov.bd)</span>
              </div>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-700 list-decimal pl-5">
                <li>
                  Google Chrome দিয়ে <span className="font-mono font-semibold">www.banbeis.gov.bd</span> →{' '}
                  <strong>শিক্ষা জরিপ ২০২৬</strong> অথবা সরাসরি <span className="font-mono">https://esurvey.ieims.banbeis.gov.bd</span>-এ প্রবেশ করুন।
                </li>
                <li>
                  পাসওয়ার্ড না থাকলে <strong>"নতুন পাসওয়ার্ড পান"</strong>-এ ক্লিক করে প্রতিষ্ঠানের ৬ ডিজিটের{' '}
                  <strong>EIIN ({state.branding.eiin})</strong> দিয়ে রেজিস্টার্ড মোবাইলে SMS পাসওয়ার্ড নিন।
                </li>
                <li>
                  লগ-ইন করে বাংলা অংশের জন্য অবশ্যই <strong>অভ্র কি-বোর্ড (Unicode) ও Nikosh ফন্ট</strong> এবং ইংরেজি নাম <strong>BLOCK LETTERS</strong>-এ এন্ট্রি দিন।
                </li>
                <li>
                  শিক্ষার্থী ও শিক্ষক তথ্যে <strong>সেপ্টেম্বর ২০২৬</strong> কাট-অফ এবং বয়স <strong>০১/০১/২০২৬</strong> অনুযায়ী দিন। আমাদের ব্রিজের ট্যাব থেকে সরাসরি দেখে এন্ট্রি দিন।
                </li>
                <li>
                  সেভ বাটন না দেখালে বা চূড়ান্ত সাবমিটে পর্যবেক্ষণ আসলে এই অ্যাপের <strong>"Validation & Sync"</strong> ট্যাব থেকে ১.২.৩, ১.৩.২১==৩.১ এবং ২.১==২.২==২.৫==২.৩৮ মিলিয়ে নিন।
                </li>
                <li>
                  চূড়ান্ত সাবমিট করার পর <strong>Print</strong> করে প্রতিষ্ঠান প্রধানের স্বাক্ষর/সীলসহ হার্ডকপি সংরক্ষণ করুন এবং উপজেলা মাধ্যমিক শিক্ষা অফিসার ও DEO-কে অবহিত করুন।
                </li>
              </ol>
            </Panel>

            <Panel className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-100 pb-2">
                <PhoneCall className="h-4 w-4 text-[var(--brand)]" />
                <span>ব্যানবেইস সদর দপ্তর হেল্পডেস্ক (info@banbeis.gov.bd)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-2.5 py-1.5">কর্মকর্তার নাম</th>
                      <th className="text-left px-2.5 py-1.5">পদবি</th>
                      <th className="text-left px-2.5 py-1.5">মোবাইল</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {BANBEIS_HEAD_OFFICE_CONTACTS.map((c) => (
                      <tr key={c.name}>
                        <td className="px-2.5 py-1.5 font-medium">{c.name}</td>
                        <td className="px-2.5 py-1.5 text-slate-600">{c.role}</td>
                        <td className="px-2.5 py-1.5 font-mono">{c.mobile}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>

          <Panel className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  ৬৪ জেলার দায়িত্বপ্রাপ্ত সহকারী প্রোগ্রামার, ইউআইটিআরসিই (UITRCE), ব্যানবেইস
                </h3>
                <p className="text-xs text-slate-500">
                  পাসওয়ার্ড রিসেট, মোবাইল নম্বর সংশোধন ও কারিগরি সহায়তার জন্য নিজ জেলার নাম দিয়ে খুঁজুন।
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={helplineQuery}
                  onChange={(e) => setHelplineQuery(e.target.value)}
                  placeholder="জেলা বা নাম লিখুন (যেমন: Dhaka, Cumilla)..."
                  className={`${inputCls} pl-9`}
                />
              </div>
            </div>

            <div className="overflow-x-auto max-h-[380px] overflow-y-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 sticky top-0">
                  <tr>
                    <th className="text-left px-3 py-2">ক্র.</th>
                    <th className="text-left px-3 py-2">সহকারী প্রোগ্রামার</th>
                    <th className="text-left px-3 py-2">বর্তমান কর্মস্থল</th>
                    <th className="text-left px-3 py-2">জরিপে দায়িত্বপ্রাপ্ত জেলা</th>
                    <th className="text-left px-3 py-2">মোবাইল নম্বর</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHelplines.map((h) => (
                    <tr key={h.sl} className="hover:bg-slate-50">
                      <td className="px-3 py-1.5 font-mono text-slate-500">{h.sl}</td>
                      <td className="px-3 py-1.5 font-medium text-slate-900">{h.name}</td>
                      <td className="px-3 py-1.5 text-slate-600">{h.station}</td>
                      <td className="px-3 py-1.5 font-semibold text-slate-800">{h.district}</td>
                      <td className="px-3 py-1.5 font-mono">{h.mobile}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {/* OFFICIAL BANBEIS HARDCOPY DRAFT PRINT MODAL */}
      <PrintModal
        open={printOpen}
        title={`BANBEIS Annual Survey 2026 Draft — EIIN ${state.branding.eiin}`}
        branding={state.branding}
        onClose={() => setPrintOpen(false)}
      >
        <div className="space-y-4 text-xs">
          <div className="text-center border-b border-slate-200 pb-3">
            <div className="font-bold text-sm">শিক্ষা প্রতিষ্ঠান বার্ষিক জরিপ ২০২৬ — স্কুল তথ্য ছক (প্রিন্ট ড্রাফট)</div>
            <div className="text-slate-600 mt-0.5">
              BANBEIS Education Institution Annual Survey 2026 · Cut-off: September 2026 · EIIN: {state.branding.eiin}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border border-slate-200 rounded-lg p-3">
            <div><strong>প্রতিষ্ঠানের নাম (বাংলা):</strong> {b.sec1.nameBn}</div>
            <div><strong>Name (BLOCK):</strong> {b.sec1.nameEnBlock}</div>
            <div><strong>ঠিকানা:</strong> {b.sec1.villageOrHolding}, ওয়ার্ড {b.sec1.wardNo}, {b.sec1.upazila}, {b.sec1.district}</div>
            <div><strong>নির্বাচনী এলাকা:</strong> {b.sec1.constituencyName} ({b.sec1.constituencyNo}) · Lat {b.sec1.latitude}, Lon {b.sec1.longitude}</div>
            <div><strong>স্তর ও গ্রুপ (১.২):</strong> {b.sec1.level} · {b.sec1.groups.join(', ')}</div>
            <div><strong>কমিটি (১.৪):</strong> {b.sec1.committeeType} ({b.sec1.committeeTotal} জন / নারী {b.sec1.committeeFemale})</div>
          </div>

          <div>
            <div className="font-bold mb-1">সেকশন ২.১ ও ২.২: শ্রেণিভিত্তিক শিক্ষার্থী সংখ্যা ২০২৬</div>
            <table className="w-full border border-slate-300 text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-300 px-2 py-1 text-left">শ্রেণি ও বিভাগ</th>
                  <th className="border border-slate-300 px-2 py-1 text-right">মোট</th>
                  <th className="border border-slate-300 px-2 py-1 text-right">ছাত্রী</th>
                  <th className="border border-slate-300 px-2 py-1 text-right">উপবৃত্তি</th>
                  <th className="border border-slate-300 px-2 py-1 text-right">উপস্থিত</th>
                </tr>
              </thead>
              <tbody>
                {bridge.sec22Rows.map((r, i) => (
                  <tr key={i}>
                    <td className="border border-slate-300 px-2 py-1">{r.className} ({r.group})</td>
                    <td className="border border-slate-300 px-2 py-1 text-right font-mono">{r.total}</td>
                    <td className="border border-slate-300 px-2 py-1 text-right font-mono">{r.female}</td>
                    <td className="border border-slate-300 px-2 py-1 text-right font-mono">{r.stipendTotal}</td>
                    <td className="border border-slate-300 px-2 py-1 text-right font-mono">{r.presentSurveyDayTotal}</td>
                  </tr>
                ))}
                <tr className="font-bold bg-slate-50">
                  <td className="border border-slate-300 px-2 py-1">মোট</td>
                  <td className="border border-slate-300 px-2 py-1 text-right font-mono">{bridge.sec21Levels.grandTotal}</td>
                  <td className="border border-slate-300 px-2 py-1 text-right font-mono">{bridge.sec21Levels.grandFemale}</td>
                  <td className="border border-slate-300 px-2 py-1 text-right font-mono">{bridge.sec22Rows.reduce((s, x) => s + x.stipendTotal, 0)}</td>
                  <td className="border border-slate-300 px-2 py-1 text-right font-mono">{bridge.sec22Rows.reduce((s, x) => s + x.presentSurveyDayTotal, 0)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <div className="font-bold mb-1">সেকশন ১.৩.২১ ও ৩.১: কর্মরত টিচিং ও নন-টিচিং স্টাফ ({bridge.workingStaff.length} জন)</div>
            <div className="border border-slate-300 rounded p-2 font-mono">
              Teaching: {bridge.staffTotals.teachingTotal} (Female: {bridge.staffTotals.teachingFemale}) ·
              Non-Teaching: {bridge.staffTotals.nonTeachingTotal} (Female: {bridge.staffTotals.nonTeachingFemale}) ·
              MPO: {bridge.staffTotals.mpoTeachingTotal + bridge.staffTotals.mpoNonTeachingTotal}
            </div>
          </div>

          <div>
            <div className="font-bold mb-1">সেকশন ৪: অবকাঠামো, আইসিটি, ওয়াশ ও দুর্যোগ</div>
            <div className="border border-slate-300 rounded p-2 grid grid-cols-2 gap-1.5">
              <div>কম্পিউটার ল্যাব/ICTD: {b.sec4.hasComputerLab ? 'হ্যাঁ' : 'না'} ({b.sec4.ictdLabComputers} কম্পিউটার)</div>
              <div>ডিজিটাল হাজিরা (৪.৩.৯): {b.sec4.usesDigitalHajira ? 'হ্যাঁ (শিক্ষার্থী ও স্টাফ)' : 'না'}</div>
              <div>সিসিটিভি ও ইন্টারনেট: {b.sec4.cctvCount} ক্যামেরা · {b.sec4.bandwidthMbps} Mbps</div>
              <div>মাসিক ব্যবস্থাপনা (৪.৭.৫.১) ও ই-কোলাই: {b.sec4.hasMenstrualHygiene ? 'হ্যাঁ' : 'না'} / {b.sec4.eColiTested ? 'পরীক্ষিত' : 'না'}</div>
            </div>
          </div>

          {/* Official Page 46 Signature Matrix */}
          <div className="grid grid-cols-3 gap-4 pt-6 text-[11px] text-slate-700">
            <div className="border-t border-slate-400 pt-2">
              <div className="font-semibold">উপজেলা/থানা মাধ্যমিক শিক্ষা অফিসার</div>
              <div>স্বাক্ষর ও নামসহ সীল:</div>
              <div>তারিখ: _____________</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-semibold">জেলা শিক্ষা অফিসার (DEO)</div>
              <div>স্বাক্ষর ও নামসহ সীল:</div>
              <div>তারিখ: _____________</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-semibold">প্রতিষ্ঠান প্রধান ({state.branding.principalName})</div>
              <div>মোবাইল: {state.branding.phone}</div>
              <div>ই-মেইল: {state.branding.email}</div>
            </div>
          </div>
        </div>
      </PrintModal>
    </div>
  );
};
