import type { SchoolBranding } from '../types/school';

export const SchoolLogo: React.FC<{ branding: SchoolBranding; size?: 'sm' | 'md' | 'lg' }> = ({
  branding,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-16 w-16' : 'h-11 w-11';
  const iconDim = size === 'sm' ? 20 : size === 'lg' ? 36 : 26;

  if (branding.logoPreset === 'custom' && branding.customLogoDataUrl) {
    return (
      <img
        src={branding.customLogoDataUrl}
        alt={branding.name}
        referrerPolicy="no-referrer"
        className={`${dim} rounded-lg object-contain bg-white border border-slate-200 p-0.5 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dim} rounded-lg flex items-center justify-center text-white shrink-0`}
      style={{ backgroundColor: branding.brandColor }}
      aria-hidden="true"
    >
      {branding.logoPreset === 'book' ? (
        <svg width={iconDim} height={iconDim} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 0 2 19.5z" />
          <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5.5a2.5 2.5 0 0 1 2.5 2.5z" />
        </svg>
      ) : branding.logoPreset === 'shield' ? (
        <svg width={iconDim} height={iconDim} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      ) : branding.logoPreset === 'star' ? (
        <svg width={iconDim} height={iconDim} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ) : (
        <svg width={iconDim} height={iconDim} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      )}
    </div>
  );
};
