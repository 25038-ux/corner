import type { CSSProperties } from 'react';
import { borders, colors, layout, radii, spacing } from '../design/tokens';

type AvatarStyle = 'sunny' | 'chill' | 'spark' | 'bold' | string;

const knownStyles = ['sunny', 'chill', 'spark', 'bold'] as const;
const labels: Record<(typeof knownStyles)[number], string> = {
  sunny: 'Sunny',
  chill: 'Chill',
  spark: 'Spark',
  bold: 'Bold',
};

function AvatarFace({ style }: { style: string }) {
  const safeStyle = knownStyles.includes(style as (typeof knownStyles)[number]) ? style : 'sunny';
  return <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">
    <path d="M13 29c0-13 8-22 19-22s19 9 19 22v8c0 12-8 20-19 20S13 49 13 37z" fill={colors.accent} stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinejoin="round" />
    {safeStyle === 'sunny' && <path d="M14 24c3-11 9-16 18-16s15 5 18 16c-6-4-11-5-18-5s-12 1-18 5z" fill={colors.brand} stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinejoin="round" />}
    {safeStyle === 'chill' && <path d="M13 25h38" fill="none" stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinecap="round" />}
    {safeStyle === 'spark' && <path d="m32 5 2.5 5.5L40 13l-5.5 2.5L32 21l-2.5-5.5L24 13l5.5-2.5z" fill={colors.brand} stroke={colors.textPrimary} strokeWidth={borders.thin} strokeLinejoin="round" />}
    {safeStyle === 'bold' && <path d="M12 25 18 9l14 7 14-7 6 16" fill={colors.brand} stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinejoin="round" />}
    {safeStyle === 'chill' ? <path d="M20 30h8m8 0h8" fill="none" stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinecap="round" /> : <><circle cx="24" cy="30" r="2" fill={colors.textPrimary} /><circle cx="40" cy="30" r="2" fill={colors.textPrimary} /></>}
    {safeStyle === 'bold' ? <path d="M25 42q7-8 14 0" fill="none" stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinecap="round" /> : <path d="M25 40q7 8 14 0" fill="none" stroke={colors.textPrimary} strokeWidth={borders.strong} strokeLinecap="round" />}
    {safeStyle === 'sunny' && <path d="M17 36h4m22 0h4" stroke={colors.brand} strokeWidth={borders.strong} strokeLinecap="round" />}
  </svg>;
}

export function Avatar({ style = 'sunny', name, size = 'small' }: { style?: AvatarStyle; name?: string; size?: 'small' | 'large' }) {
  const dimension = size === 'large' ? spacing[24] : layout.avatar;
  const styleName = labels[style as keyof typeof labels] ?? 'Sunny';
  const accessibleName = name ? `${name}'s avatar` : `${styleName} avatar`;
  const css: CSSProperties = { width: dimension, height: dimension, display: 'inline-flex', flex: 'none', overflow: 'hidden', border: `${borders.thin} solid ${colors.textPrimary}`, borderRadius: radii.pill, backgroundColor: colors.surface };
  return <span role="img" aria-label={accessibleName} style={css}><AvatarFace style={style} /></span>;
}

export function AvatarPicker({ value, onChange }: { value: string; onChange: (style: string) => void }) {
  const pickerStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: spacing[2] };
  return <div role="group" aria-label="Choose an avatar" style={pickerStyle}>
    {knownStyles.map(style => {
      const selected = value === style;
      const buttonStyle: CSSProperties = {
        width: layout.control,
        height: layout.control,
        minWidth: layout.control,
        padding: spacing[1],
        display: 'grid',
        placeItems: 'center',
        border: `${selected ? borders.strong : borders.thin} solid ${selected ? colors.textPrimary : colors.border}`,
        borderRadius: radii.medium,
        backgroundColor: selected ? colors.accent : colors.surface,
        color: colors.textPrimary,
        cursor: 'pointer',
      };
      return <button key={style} type="button" aria-label={labels[style]} aria-pressed={selected} onClick={() => onChange(style)} style={buttonStyle}>
        <span aria-hidden="true" style={{ display: 'block', width: layout.iconLarge, height: layout.iconLarge }}><AvatarFace style={style} /></span>
      </button>;
    })}
  </div>;
}
