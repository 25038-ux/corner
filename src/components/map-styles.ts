import { tokens as t } from '../design/tokens';

// Map markers animate only on hover/selection to communicate their interactive state.
// The transition lasts uiDefault and uses the shared standard easing.
export const mapStyles = `
.hangout-map { position: relative; width: 100%; height: 100%; overflow: hidden; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.large}; background: ${t.colors.mapWater}; font-family: ${t.fontFamilies.sans}; font-size: ${t.typeScale.body}; line-height: ${t.lineHeights.body}; }
.hangout-map__canvas { width: 100%; height: 100%; }
.hangout-map.is-picking .maplibregl-canvas { cursor: crosshair; }
.hangout-map__controls { position: absolute; z-index: 2; inset-block-start: ${t.spacing[3]}; inset-inline-end: ${t.spacing[3]}; display: grid; gap: ${t.spacing[2]}; }
.hangout-map__controls button, .hangout-map__error button { display: grid; place-items: center; min-width: ${t.layout.control}; min-height: ${t.layout.control}; padding: ${t.spacing[2]}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.surface}; color: ${t.colors.textPrimary}; }
.hangout-map__controls svg { width: ${t.layout.icon}; height: ${t.layout.icon}; }
.hangout-map__pin { display: grid; place-items: center; position: relative; min-width: ${t.layout.control}; min-height: ${t.layout.control}; padding: ${t.spacing[2]}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.surface}; color: ${t.colors.textPrimary}; }
.hangout-map__pin.is-selected { background: ${t.colors.accent}; }
.hangout-map__pin.is-hot { border-color: ${t.colors.brand}; }
.hangout-map__pin svg, .hangout-map__picked svg { width: ${t.layout.icon}; height: ${t.layout.icon}; }
.hangout-map__count { position: absolute; inset-block-start: calc(${t.spacing[6]} * -1); inset-inline-start: 50%; padding: ${t.spacing[1]} ${t.spacing[2]}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.surface}; color: ${t.colors.textPrimary}; white-space: nowrap; transform: translateX(-50%); }
.hangout-map__picked { display: grid; place-items: center; width: ${t.layout.control}; height: ${t.layout.control}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.brand}; color: ${t.colors.surface}; }
.hangout-map__hint, .hangout-map__error { position: absolute; z-index: 2; inset-inline-start: ${t.spacing[3]}; inset-block-end: ${t.spacing[3]}; max-width: ${t.measures.body}; padding: ${t.spacing[3]}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.medium}; background: ${t.colors.surface}; color: ${t.colors.textPrimary}; }
.hangout-map__error { inset-block-start: 50%; inset-block-end: auto; transform: translateY(-50%); }
.hangout-map__error p { margin-block-end: ${t.spacing[2]}; }
.hangout-map__controls button:hover, .hangout-map__error button:hover { background: ${t.colors.surfaceSubtle}; }
.hangout-map__controls button:focus-visible, .hangout-map__error button:focus-visible, .hangout-map__pin:focus-visible { outline: ${t.borders.focus} solid ${t.colors.focusRing}; outline-offset: ${t.spacing[1]}; }
.maplibregl-ctrl-attrib { font-family: ${t.fontFamilies.sans}; font-size: ${t.typeScale.body}; }
.maplibregl-ctrl-attrib a { color: ${t.colors.textPrimary}; }
@media (prefers-reduced-motion: no-preference) {
  .hangout-map__pin { transition: transform ${t.motion.duration.uiDefault}ms ${t.motion.easing.standard}; }
  .hangout-map__pin:hover { transform: scale(${t.motion.scale.hover}); }
  .hangout-map__pin:active { transform: scale(${t.motion.scale.press}); }
}
`;
