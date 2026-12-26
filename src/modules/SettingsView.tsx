import React, { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type { Lang, SchoolBranding, SchoolState } from '../types/school';
import { BRAND_COLOR_PRESETS } from '../data/seedData';
import { SchoolLogo } from '../components/SchoolLogo';
import { inputCls, Panel, primaryBtnCls, SectionHeader, secondaryBtnCls } from '../components/ui';

const QUICK_SCHOOLS: Array<Partial<SchoolBranding>> = [
  {
    name: 'Al-Hera Model Academy',
    shortName: 'Al-Hera',
    eiin: '134829',
    address: 'Plot 14, Block C, Mirpur-10, Dhaka-1216',
    brandColor: '#0F5132',
    logoPreset: 'crest',
    motto: 'Knowledge, Character & Excellence',
  },
  {
    name: 'Beacon Light Public School',
    shortName: 'Beacon Light',
    eiin: '108442',
    address: 'Road 7, Dhanmondi, Dhaka-1209',
    brandColor: '#1E3A8A',
    logoPreset: 'shield',
    motto: 'Lead With Integrity & Wisdom',
  },
  {
    name: "Greenfield Girls' High School",
    shortName: 'Greenfield',
    eiin: '122615',
    address: 'Sector 4, Uttara, Dhaka-1230',
    brandColor: '#7F1D1D',
    logoPreset: 'star',
    motto: 'Empowering Minds, Building Futures',
  },
];

export const SettingsView: React.FC<{
  state: SchoolState;
  lang: Lang;
  onUpdate: (fn: (prev: SchoolState) => SchoolState) => void;
  onResetDemo: () => void;
}> = ({ state, lang, onUpdate, onResetDemo }) => {
  const tx = (en: string, bn: string) => (lang === 'en' ? en : bn);
  const [saved, setSaved] = useState(false);

  const patch = (partial: Partial<SchoolBranding>) => {
    onUpdate((prev) => ({
      ...prev,
      branding: { ...prev.branding, ...partial },
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        patch({ logoPreset: 'custom', customLogoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={tx('White-Label School Branding', 'স্কুল ব্র্যান্ডিং ও সেটিংস (White-Label)')}
        subtitle={tx(
          'Change School Name, Logo, EIIN, Address, Principal Name, and theme color live during any client presentation.',
          'যেকোনো স্কুলকে ডেমো দেখানোর সময় মুহূর্তেই তাদের নাম, লোগো, EIIN, ঠিকানা ও রঙ পরিবর্তন করুন—সব কার্ড, রসিদ ও রিপোর্টে সাথে সাথেই আপডেট হবে।'
        )}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/downloads/campusflow-school-demo-cpanel.zip"
              download="campusflow-school-demo-cpanel.zip"
              className={primaryBtnCls}
            >
              <Download className="h-4 w-4" />
              {tx('Download cPanel Pack', 'cPanel প্যাক ডাউনলোড')}
            </a>
            <button type="button" onClick={onResetDemo} className={secondaryBtnCls}>
              <RotateCcw className="h-4 w-4" />
              {tx('Reset Demo Data', 'ডেমো রিসেট করুন')}
            </button>
          </div>
        }
      />

      {saved && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900">
          {tx('Branding updated live across the entire workspace & print documents.', 'ব্র্যান্ডিং সফলভাবে সম্পূর্ণ সফটওয়্যারে আপডেট হয়েছে।')}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        {QUICK_SCHOOLS.map((sc) => (
          <Panel key={sc.eiin} className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">{sc.name}</div>
              <div className="text-xs font-mono text-slate-500">EIIN {sc.eiin}</div>
            </div>
            <button type="button" onClick={() => patch(sc)} className={secondaryBtnCls}>
              Load
            </button>
          </Panel>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-8 p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
              School Full Name
              <input className={`${inputCls} mt-1`} value={state.branding.name} onChange={(e) => patch({ name: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Short Name
              <input className={`${inputCls} mt-1`} value={state.branding.shortName} onChange={(e) => patch({ shortName: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              EIIN Number
              <input className={`${inputCls} mt-1 font-mono`} value={state.branding.eiin} onChange={(e) => patch({ eiin: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Principal Name
              <input className={`${inputCls} mt-1`} value={state.branding.principalName} onChange={(e) => patch({ principalName: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Academic Year
              <input className={`${inputCls} mt-1 font-mono`} value={state.branding.academicYear} onChange={(e) => patch({ academicYear: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Phone
              <input className={`${inputCls} mt-1 font-mono`} value={state.branding.phone} onChange={(e) => patch({ phone: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Email
              <input className={`${inputCls} mt-1`} value={state.branding.email} onChange={(e) => patch({ email: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
              Campus Address
              <input className={`${inputCls} mt-1`} value={state.branding.address} onChange={(e) => patch({ address: e.target.value })} />
            </label>
            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
              School Motto
              <input className={`${inputCls} mt-1`} value={state.branding.motto} onChange={(e) => patch({ motto: e.target.value })} />
            </label>
          </div>
        </Panel>

        <Panel className="lg:col-span-4 p-6 space-y-6 h-fit">
          <div className="flex items-center gap-4">
            <SchoolLogo branding={state.branding} size="lg" />
            <div className="min-w-0">
              <div className="text-base font-bold text-slate-900 truncate">{state.branding.name}</div>
              <div className="text-xs font-mono text-slate-500">EIIN: {state.branding.eiin}</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">Logo Crest Preset</div>
            <div className="flex flex-wrap gap-2">
              {(['crest', 'book', 'shield', 'star'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => patch({ logoPreset: preset })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border cursor-pointer ${
                    state.branding.logoPreset === preset
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <label className={`${primaryBtnCls} w-full mt-2`}>
              <Upload className="h-4 w-4" />
              Upload Custom Logo
              <input type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} />
            </label>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">Primary Theme Color</div>
            <div className="flex flex-wrap gap-2">
              {BRAND_COLOR_PRESETS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => patch({ brandColor: c.hex })}
                  className={`h-8 w-8 rounded-full border-2 cursor-pointer transition ${
                    state.branding.brandColor === c.hex ? 'border-slate-900 scale-110' : 'border-white shadow'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};
