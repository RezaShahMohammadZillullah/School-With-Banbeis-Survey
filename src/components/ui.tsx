import React from 'react';
import { Printer, X } from 'lucide-react';
import type { SchoolBranding } from '../types/school';
import { SchoolLogo } from './SchoolLogo';

export const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/15 transition';

export const primaryBtnCls =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer';

export const secondaryBtnCls =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer';

export const Panel: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`rounded-xl border border-slate-200 bg-white ${className}`}>{children}</div>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-balance">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-slate-500 max-w-2xl">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const PrintModal: React.FC<{
  open: boolean;
  title: string;
  branding: SchoolBranding;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ open, title, branding, onClose, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden my-auto">
        <div className="no-print flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5 bg-slate-50">
          <span className="text-sm font-semibold text-slate-800">{title}</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => window.print()} className={primaryBtnCls}>
              <Printer className="h-4 w-4" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div id="print-sheet" className="p-6 sm:p-8 bg-white text-slate-900 space-y-5">
          <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
            <SchoolLogo branding={branding} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="text-xl font-bold tracking-tight" style={{ color: branding.brandColor }}>
                {branding.name}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{branding.address}</div>
              <div className="text-xs text-slate-500 mt-0.5 font-mono">
                EIIN: {branding.eiin} · {branding.phone} · {branding.email}
              </div>
            </div>
            <div className="text-right text-xs text-slate-500 shrink-0 hidden sm:block">
              <div className="font-semibold text-slate-700">Session {branding.academicYear}</div>
              <div>{branding.motto}</div>
            </div>
          </div>
          {children}
          <div className="flex items-end justify-between pt-8 text-xs text-slate-500">
            <div>Printed on {new Date().toLocaleDateString('en-GB')}</div>
            <div className="text-center border-t border-slate-300 pt-1.5 min-w-[160px] text-slate-700 font-medium">
              {branding.principalName}
              <div className="font-normal text-slate-500">Principal</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
