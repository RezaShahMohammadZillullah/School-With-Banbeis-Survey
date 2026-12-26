import React from 'react';
import { Check } from 'lucide-react';
import type { Lang, SchoolState, ToggleableModuleId } from '../types/school';
import { MODULE_CATALOG } from '../data/seedData';
import { formatBdt } from '../utils/schoolUtils';
import { Panel, SectionHeader, secondaryBtnCls } from '../components/ui';

const PRESETS: Array<{
  name: string;
  desc: string;
  ids: ToggleableModuleId[];
}> = [
  {
    name: 'Admission Starter',
    desc: 'For schools launching December intake fast',
    ids: ['admission', 'students', 'attendance', 'accounts', 'notices'],
  },
  {
    name: 'Academic Core',
    desc: 'Complete teaching, exams & character suite',
    ids: ['admission', 'students', 'attendance', 'academics', 'exams', 'eca', 'character', 'accounts', 'committee', 'notices'],
  },
  {
    name: 'Full Enterprise',
    desc: 'All 13 modules enabled including HR & Ops',
    ids: MODULE_CATALOG.map((m) => m.id),
  },
];

export const ModulesManagerView: React.FC<{
  state: SchoolState;
  lang: Lang;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
}> = ({ state, lang, onUpdate }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);

  const toggle = (id: ToggleableModuleId) => {
    onUpdate((prev) => ({
      ...prev,
      enabledModules: { ...prev.enabledModules, [id]: !prev.enabledModules[id] },
    }));
  };

  const applyPreset = (ids: ToggleableModuleId[]) => {
    const next = {} as Record<ToggleableModuleId, boolean>;
    for (const m of MODULE_CATALOG) next[m.id] = ids.includes(m.id);
    onUpdate((prev) => ({ ...prev, enabledModules: next }));
  };

  const enabledList = MODULE_CATALOG.filter((m) => state.enabledModules[m.id]);
  const monthlyTotal = enabledList.reduce((sum, m) => sum + m.monthlyPriceBdt, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('Plug-and-Play Modules & Licensing', 'মডিউল নির্বাচন ও প্যাকেজ কাস্টমাইজেশন')}
        subtitle={tx(
          'Add or omit any module live to match each school’s exact needs. The navigation menu updates instantly.',
          'প্রতিটি স্কুলের চাহিদা অনুযায়ী যেকোনো মডিউল তাৎক্ষণিক চালু বা বন্ধ করুন—মেনু ও প্যাকেজ মূল্য সাথে সাথেই আপডেট হবে।'
        )}
        actions={
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right">
            <div className="text-[11px] text-slate-500">{tx('Estimated Plan', 'আনুমানিক প্যাকেজ')}</div>
            <div className="text-base font-bold font-mono text-slate-900">
              {formatBdt(monthlyTotal)}/mo · {enabledList.length}/{MODULE_CATALOG.length}
            </div>
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-3">
        {PRESETS.map((p) => (
          <Panel key={p.name} className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">{p.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{p.desc}</div>
            </div>
            <button type="button" onClick={() => applyPreset(p.ids)} className={secondaryBtnCls}>
              Apply
            </button>
          </Panel>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MODULE_CATALOG.map((mod) => {
          const on = Boolean(state.enabledModules[mod.id]);
          return (
            <Panel
              key={mod.id}
              className={`p-5 flex flex-col justify-between gap-4 transition ${
                on ? 'border-[var(--brand-border)]' : 'opacity-75 bg-slate-50/70'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">{mod.category}</span>
                  <span className="text-xs font-mono font-semibold text-slate-700">
                    {formatBdt(mod.monthlyPriceBdt)}/mo
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {lang === 'en' ? mod.labelEn : mod.labelBn}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'en' ? mod.descEn : mod.descBn}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className={`text-xs font-semibold ${on ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {on ? tx('Enabled', 'চালু আছে') : tx('Omitted', 'বন্ধ আছে')}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => toggle(mod.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    on
                      ? 'bg-[var(--brand)] text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {on && <Check className="h-3.5 w-3.5" />}
                  {on ? tx('Active', 'চালু') : tx('Add Module', 'যুক্ত করুন')}
                </button>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
