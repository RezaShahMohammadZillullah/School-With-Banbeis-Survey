import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  Blocks,
  BookMarked,
  Bus,
  CalendarCheck2,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  IdCard,
  LayoutDashboard,
  Lock,
  Menu,
  Settings,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { Lang, ModuleId, SchoolState, UserRole } from './types/school';
import { INITIAL_SCHOOL_STATE } from './data/seedData';
import { applyBrandTheme } from './utils/schoolUtils';
import { SchoolLogo } from './components/SchoolLogo';
import { DashboardView } from './modules/DashboardView';
import { CommitteeView } from './modules/CommitteeView';
import { AdmissionView } from './modules/AdmissionView';
import { StudentsView } from './modules/StudentsView';
import { AttendanceView } from './modules/AttendanceView';
import { AcademicsView } from './modules/AcademicsView';
import { ExamsView } from './modules/ExamsView';
import { EcaView } from './modules/EcaView';
import { CharacterView } from './modules/CharacterView';
import { AccountsView } from './modules/AccountsView';
import { DocumentsView, HrView, NoticesView, OperationsView } from './modules/HrNoticesOpsView';
import { ModulesManagerView } from './modules/ModulesManagerView';
import { SettingsView } from './modules/SettingsView';
import { BanbeisView } from './modules/BanbeisView';

const STORAGE_KEY = 'campusflow_demo_state_v3';

const loadState = (): SchoolState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SchoolState;
      if (parsed && parsed.branding && parsed.enabledModules) {
        return {
          ...INITIAL_SCHOOL_STATE,
          ...parsed,
          enabledModules: { ...INITIAL_SCHOOL_STATE.enabledModules, ...parsed.enabledModules },
          banbeis: {
            ...INITIAL_SCHOOL_STATE.banbeis,
            ...(parsed.banbeis || {}),
            sec1: { ...INITIAL_SCHOOL_STATE.banbeis.sec1, ...(parsed.banbeis?.sec1 || {}) },
            sec2: { ...INITIAL_SCHOOL_STATE.banbeis.sec2, ...(parsed.banbeis?.sec2 || {}) },
            sec3: { ...INITIAL_SCHOOL_STATE.banbeis.sec3, ...(parsed.banbeis?.sec3 || {}) },
            sec4: { ...INITIAL_SCHOOL_STATE.banbeis.sec4, ...(parsed.banbeis?.sec4 || {}) },
          },
        };
      }
    }
  } catch {
    // fallback to clean seed state
  }
  return INITIAL_SCHOOL_STATE;
};

interface NavDef {
  id: ModuleId;
  en: string;
  bn: string;
  icon: React.FC<{ className?: string }>;
  roles: UserRole[];
  alwaysVisible?: boolean;
}

const NAV_ITEMS: NavDef[] = [
  { id: 'dashboard', en: 'Overview', bn: 'ওভারভিউ', icon: LayoutDashboard, roles: ['admin', 'committee', 'teacher', 'guardian'], alwaysVisible: true },
  { id: 'committee', en: 'Committee Board', bn: 'কমিটি অ্যানালিটিক্স', icon: BarChart3, roles: ['admin', 'committee'] },
  { id: 'admission', en: 'Admissions', bn: 'ভর্তি ব্যবস্থাপনা', icon: UserPlus, roles: ['admin', 'teacher', 'committee'] },
  { id: 'students', en: 'Students', bn: 'শিক্ষার্থী তালিকা', icon: Users, roles: ['admin', 'teacher', 'committee'] },
  { id: 'attendance', en: 'Attendance', bn: 'ডিজিটাল হাজিরা', icon: CalendarCheck2, roles: ['admin', 'teacher', 'committee', 'guardian'] },
  { id: 'academics', en: 'Routine & Tuition', bn: 'রুটিন ও টিউশন', icon: BookMarked, roles: ['admin', 'teacher', 'committee', 'guardian'] },
  { id: 'exams', en: 'Tests & Exams', bn: 'টেস্ট ও পরীক্ষা', icon: ClipboardList, roles: ['admin', 'teacher', 'committee', 'guardian'] },
  { id: 'eca', en: 'ECA Clubs', bn: 'সহশিক্ষা (ECA)', icon: Award, roles: ['admin', 'teacher', 'committee', 'guardian'] },
  { id: 'character', en: 'Character Growth', bn: 'চরিত্র মূল্যায়ন', icon: HeartHandshake, roles: ['admin', 'teacher', 'committee', 'guardian'] },
  { id: 'accounts', en: 'Accounts & P/L', bn: 'হিসাব ও লাভ-ক্ষতি', icon: CreditCard, roles: ['admin', 'committee', 'guardian'] },
  { id: 'hr', en: 'Teachers & Payroll', bn: 'শিক্ষক ও বেতন', icon: GraduationCap, roles: ['admin', 'committee'] },
  { id: 'notices', en: 'Notices & Parent', bn: 'নোটিশ ও অভিভাবক', icon: Bell, roles: ['admin', 'teacher', 'committee', 'guardian'] },
  { id: 'operations', en: 'Library & Bus', bn: 'লাইব্রেরি ও বাস', icon: Bus, roles: ['admin', 'teacher', 'committee'] },
  { id: 'documents', en: 'ID & Certificates', bn: 'আইডি ও সনদপত্র', icon: IdCard, roles: ['admin', 'teacher', 'guardian'] },
  { id: 'banbeis', en: 'BANBEIS 2026 Bridge', bn: 'ব্যানবেইস ২০২৬ ব্রিজ', icon: FileSpreadsheet, roles: ['admin', 'teacher', 'committee'] },
  { id: 'modules', en: 'Modules & Plans', bn: 'মডিউল ও প্যাকেজ', icon: Blocks, roles: ['admin'], alwaysVisible: true },
  { id: 'settings', en: 'School Branding', bn: 'স্কুল ব্র্যান্ডিং', icon: Settings, roles: ['admin'], alwaysVisible: true },
];

export default function App() {
  const [state, setState] = useState<SchoolState>(loadState);
  const [lang, setLang] = useState<Lang>('en');
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    applyBrandTheme(state.branding);
  }, [state.branding]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }, [state]);

  const visibleNav = useMemo(() => {
    return NAV_ITEMS.filter((item) => {
      if (!item.roles.includes(state.activeRole)) return false;
      if (item.alwaysVisible) return true;
      return state.enabledModules[item.id as keyof SchoolState['enabledModules']];
    });
  }, [state.activeRole, state.enabledModules]);

  // If the current module gets disabled or disallowed for active role, safely return to dashboard/committee.
  useEffect(() => {
    if (!visibleNav.some((n) => n.id === activeModule)) {
      setActiveModule(state.activeRole === 'committee' ? 'committee' : 'dashboard');
    }
  }, [visibleNav, activeModule, state.activeRole]);

  const handleRoleChange = (nextRole: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: nextRole }));
    if (nextRole === 'committee') {
      setActiveModule(state.enabledModules.committee ? 'committee' : 'dashboard');
    } else if (nextRole === 'guardian') {
      setActiveModule(state.enabledModules.notices ? 'notices' : 'dashboard');
    } else {
      setActiveModule('dashboard');
    }
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SCHOOL_STATE);
    setActiveModule('dashboard');
  };

  const isReadOnly = state.activeRole === 'committee' || state.activeRole === 'guardian';
  const activeNavDef = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardView state={state} lang={lang} onNavigate={setActiveModule} />;
      case 'committee':
        return <CommitteeView state={state} lang={lang} />;
      case 'admission':
        return <AdmissionView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'students':
        return <StudentsView state={state} lang={lang} />;
      case 'attendance':
        return <AttendanceView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'academics':
        return <AcademicsView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'exams':
        return <ExamsView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'eca':
        return <EcaView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'character':
        return <CharacterView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'accounts':
        return (
          <AccountsView
            state={state}
            lang={lang}
            readOnly={state.activeRole !== 'admin'}
            onUpdate={setState}
          />
        );
      case 'hr':
        return <HrView state={state} lang={lang} readOnly={state.activeRole !== 'admin'} onUpdate={setState} />;
      case 'notices':
        return <NoticesView state={state} lang={lang} readOnly={isReadOnly} onUpdate={setState} />;
      case 'operations':
        return <OperationsView state={state} lang={lang} />;
      case 'documents':
        return <DocumentsView state={state} lang={lang} />;
      case 'banbeis':
        return (
          <BanbeisView
            state={state}
            lang={lang}
            readOnly={state.activeRole === 'committee' || state.activeRole === 'guardian'}
            onUpdate={setState}
          />
        );
      case 'modules':
        return <ModulesManagerView state={state} lang={lang} onUpdate={setState} />;
      case 'settings':
        return <SettingsView state={state} lang={lang} onUpdate={setState} onResetDemo={resetDemo} />;
      default:
        return <DashboardView state={state} lang={lang} onNavigate={setActiveModule} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F6F8FA] text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[256px] border-r border-slate-200 bg-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <SchoolLogo branding={state.branding} size="sm" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{state.branding.shortName}</div>
              <div className="text-[11px] font-mono text-slate-500">EIIN {state.branding.eiin}</div>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-soft)] text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--brand)]' : 'text-slate-400'}`}
                />
                <span className="truncate">{lang === 'en' ? item.en : item.bn}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500">
          <div className="font-semibold text-slate-700">Vartex Engineering</div>
          <div className="font-mono">vartexengg.com</div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="text-slate-400 hidden sm:inline truncate max-w-[180px]">
                {state.branding.shortName}
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {lang === 'en' ? activeNavDef.en : activeNavDef.bn}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isReadOnly && (
              <span className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <Lock className="h-3.5 w-3.5" />
                View-Only
              </span>
            )}
            <select
              aria-label="Switch demo role"
              value={state.activeRole}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer focus:border-[var(--brand)] focus:outline-none"
            >
              <option value="admin">Principal / Admin</option>
              <option value="committee">Committee (Read-Only)</option>
              <option value="teacher">Class Teacher</option>
              <option value="guardian">Guardian View</option>
            </select>
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
