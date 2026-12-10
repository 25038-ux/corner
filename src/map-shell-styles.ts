import { tokens as t } from './design/tokens';

// Interaction motion: press shrinks a control, hover lifts a plan card, and selection
// reveals its detail panel. All use uiDefault (200 ms), standard easing, and reduce
// to static state changes when prefers-reduced-motion is enabled.
export const mapShellStyles = `
.hangout-app { background: ${t.colors.canvas}; }
.hangout-app .brand { gap: ${t.spacing[2]}; }
.brand-period { color: ${t.colors.brand}; margin-left: calc(${t.spacing[2]} * -1); }
.profile-button { display: grid; place-items: center; padding: ${t.spacing[0]}; background: none; border: none; border-radius: ${t.radii.pill}; }
span[role="img"] > svg { width: 100%; height: 100%; }
.hangout-app .topbar { padding-block: ${t.spacing[4]}; }
.hangout-app .nav { border: none; background: ${t.colors.surfaceSubtle}; }
.hangout-app .nav-button.active { color: ${t.colors.textPrimary}; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; }
.map-workspace { display: grid; grid-template-columns: calc(${t.layout.sidebar} + ${t.spacing[24]}) minmax(0,1fr); gap: ${t.spacing[6]}; height: calc(100dvh - ${t.spacing[24]} - ${t.spacing[16]}); min-height: calc(${t.spacing[24]} * 5); }
.map-sidebar { min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: ${t.spacing[4]}; }
.sidebar-intro { padding: ${t.spacing[4]} ${t.spacing[0]} ${t.spacing[0]}; }
.sidebar-intro h1 { margin-block: ${t.spacing[4]}; }
.sidebar-intro h1 span { color: ${t.colors.brand}; }
.sidebar-intro p { color: ${t.colors.textSecondary}; }
.sidebar-intro .eyebrow { padding: ${t.spacing[0]}; font-weight: ${t.fontWeights.body}; }
.live-dot { display: inline-block; width: ${t.spacing[2]}; height: ${t.spacing[2]}; border-radius: ${t.radii.pill}; background: ${t.colors.brand}; }
.intro-faces { display: flex; align-items: center; margin-top: ${t.spacing[4]}; }
.intro-faces > span[role="img"] + span[role="img"] { margin-left: calc(${t.spacing[2]} * -1); }
.intro-faces > span:last-child { margin-left: ${t.spacing[2]}; color: ${t.colors.textSecondary}; }
.sidebar-list-heading { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[2]}; }
.mini-plans { overflow-y: auto; min-height: 0; padding-right: ${t.spacing[1]}; display: grid; align-content: start; gap: ${t.spacing[2]}; }
.mini-plan { display: flex; align-items: center; gap: ${t.spacing[3]}; width: 100%; padding: ${t.spacing[3]}; text-align: start; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.large}; }
.mini-plan:hover { border-color: ${t.colors.textPrimary}; }
.mini-plan.selected { border-color: ${t.colors.textPrimary}; background: ${t.colors.mapPark}; }
.mini-plan-copy { flex: 1; min-width: 0; }
.mini-plan-copy strong, .mini-plan-copy > span { display: block; }
.mini-plan-copy strong { font-weight: ${t.fontWeights.emphasis}; line-height: ${t.lineHeights.body}; }
.mini-plan-copy > span { color: ${t.colors.textSecondary}; }
.mini-plan > span[role="img"] { display: none !important; }
.activity-icon { display: grid; place-items: center; width: ${t.layout.control}; height: ${t.layout.control}; flex-shrink: 0; border-radius: ${t.radii.medium}; background: ${t.colors.accent}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; }
.activity-icon.sports, .activity-icon.culture { background: ${t.colors.mapWater}; }
.activity-icon.food, .activity-icon.outdoors { background: ${t.colors.mapPark}; }
.sidebar-foot { display: flex; align-items: center; gap: ${t.spacing[2]}; color: ${t.colors.textSecondary}; margin-top: auto; }
.map-stage { position: relative; min-width: 0; min-height: 0; }
.map-stage .hangout-map { border-color: ${t.colors.border}; }
.map-overlays { pointer-events: none; position: absolute; inset-block-start: ${t.spacing[4]}; inset-inline-start: ${t.spacing[4]}; inset-inline-end: calc(${t.layout.control} + ${t.spacing[8]}); display: grid; gap: ${t.spacing[3]}; }
.map-switches { display: flex; align-items: center; gap: ${t.spacing[2]}; flex-wrap: wrap; }
.map-switch { pointer-events: auto; display: inline-flex; align-items: center; gap: ${t.spacing[2]}; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; padding: ${t.spacing[2]} ${t.spacing[3]}; border-radius: ${t.radii.pill}; }
.toggle-track { display: flex; align-items: center; width: ${t.spacing[8]}; height: ${t.spacing[4]}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.surfaceSubtle}; }
.toggle-track > span { width: ${t.spacing[3]}; height: ${t.spacing[3]}; border-radius: ${t.radii.pill}; background: ${t.colors.textPrimary}; }
.map-switch.on .toggle-track { justify-content: end; background: ${t.colors.accent}; }
.map-vibes { display: flex; gap: ${t.spacing[2]}; flex-wrap: wrap; }
.map-vibe { pointer-events: auto; display: flex; align-items: center; gap: ${t.spacing[1]}; padding: ${t.spacing[2]} ${t.spacing[3]}; border-radius: ${t.radii.pill}; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.border}; }
.map-vibe.active { color: ${t.colors.surface}; background: ${t.colors.textPrimary}; border-color: ${t.colors.textPrimary}; }
.map-vibe:not(.active):hover { background: ${t.colors.accent}; }
.map-prompt, .map-plan-dock { position: absolute; inset-inline: ${t.spacing[4]}; inset-block-end: ${t.spacing[12]}; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.large}; padding: ${t.spacing[4]}; }
.map-prompt { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[3]}; }
.map-prompt > span { display: flex; gap: ${t.spacing[2]}; align-items: center; }
.map-prompt .button { white-space: nowrap; padding-inline: ${t.spacing[4]}; }
.dock-close { position: absolute; inset-inline-end: ${t.spacing[3]}; inset-block-start: ${t.spacing[3]}; background: ${t.colors.surface}; border: none; padding: ${t.spacing[1]}; border-radius: ${t.radii.pill}; }
.dock-host { display: flex; align-items: center; gap: ${t.spacing[2]}; padding-right: ${t.spacing[8]}; margin-bottom: ${t.spacing[3]}; }
.dock-label { display: none; }
.dock-meta { display: flex; align-items: center; gap: ${t.spacing[2]}; color: ${t.colors.textSecondary}; margin-block: ${t.spacing[3]}; }
.dock-bottom { display: flex; justify-content: space-between; align-items: center; gap: ${t.spacing[3]}; }
.cancel-picking { position: absolute; inset-block-end: ${t.spacing[24]}; inset-inline-start: ${t.spacing[4]}; }
.join-celebration { position: absolute; inset: ${t.spacing[0]}; display: flex; flex-direction: column; gap: ${t.spacing[4]}; align-items: center; justify-content: center; background: ${t.colors.accent}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.large}; pointer-events: none; }
.map-loading { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${t.spacing[4]}; background: ${t.colors.mapPark}; border-radius: ${t.radii.large}; }
.app-footnote { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[4]}; color: ${t.colors.textSecondary}; padding-block: ${t.spacing[4]}; }
.app-footnote > span:last-child { display: flex; align-items: center; gap: ${t.spacing[2]}; }
.app-notice { margin-block: ${t.spacing[0]} ${t.spacing[4]}; }
.browse-banner { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[8]}; background: ${t.colors.brand}; border-radius: ${t.radii.large}; padding: ${t.spacing[8]}; margin-bottom: ${t.spacing[8]}; }
.browse-banner h1 { color: ${t.colors.surface}; margin-top: ${t.spacing[4]}; }
.browse-banner-note { display: flex; align-items: center; gap: ${t.spacing[4]}; max-width: ${t.layout.sidebar}; padding: ${t.spacing[6]}; border-radius: ${t.radii.large}; background: ${t.colors.accent}; transform: rotate(${t.rotation.right}); }
.browse-banner-note h3 { text-align: start; }
.browse-chips { margin-bottom: ${t.spacing[6]}; }
.activity-art { position: relative; height: calc(${t.spacing[24]} + ${t.spacing[24]}); overflow: hidden; background: ${t.colors.accent}; }
.activity-art.sports, .activity-art.culture { background: ${t.colors.mapWater}; }
.activity-art.outdoors, .activity-art.food { background: ${t.colors.mapPark}; }
.activity-art.games { background: ${t.colors.brand}; }
.activity-art-symbol { position: absolute; width: ${t.spacing[24]}; height: ${t.spacing[24]}; inset-inline-start: ${t.spacing[8]}; inset-block-end: ${t.spacing[6]}; transform: rotate(${t.rotation.left}); }
.activity-art-avatar { position: absolute; inset-inline-end: ${t.spacing[8]}; inset-block-end: ${t.spacing[6]}; transform: rotate(${t.rotation.right}); }
.detail-intro { display: flex; align-items: center; gap: ${t.spacing[4]}; }
.detail-intro > div { min-width: 0; }
.detail-intro h2 { margin-top: ${t.spacing[2]}; }
.detail-actions { margin-block: ${t.spacing[6]} ${t.spacing[3]}; }
.friend-badge { display: flex; align-items: center; gap: ${t.spacing[1]}; padding: ${t.spacing[1]} ${t.spacing[3]}; border-radius: ${t.radii.pill}; background: ${t.colors.mapPark}; }
.person-card { flex-wrap: wrap; }
.person-card .person-info { min-width: ${t.spacing[24]}; }
.person-card .person-actions { width: 100%; justify-content: flex-end; }
.person-info h3 { margin-bottom: ${t.spacing[2]}; }
.new-faces-heading { margin-top: ${t.spacing[8]}; }
.hangout-map__pin.is-hot { background: ${t.colors.brand}; color: ${t.colors.surface}; border-color: ${t.colors.textPrimary}; }
.hangout-map__pin.is-selected { background: ${t.colors.accent}; color: ${t.colors.textPrimary}; }
.maplibregl-ctrl { box-shadow: ${t.shadows.none} !important; }
.maplibregl-ctrl-attrib { background: ${t.colors.surface} !important; color: ${t.colors.textPrimary} !important; border-radius: ${t.radii.small}; }
@media (max-width: ${t.layout.breakpointLarge}) {
 .map-workspace { grid-template-columns: ${t.layout.sidebar} minmax(0,1fr); }
 .mini-plan { gap: ${t.spacing[2]}; padding: ${t.spacing[2]}; }
 .mini-plan .activity-icon { display: none; }
 .sidebar-intro h1 { overflow-wrap: normal; }
 .intro-faces > span:last-child { display: none; }
 .map-prompt > span { display: none; }
 .map-prompt { justify-content: center; background: ${t.colors.transparent}; border: none; }
 .map-vibe > span { display: none; }
 .map-workspace { height: calc(100dvh - ${t.spacing[24]} - ${t.spacing[24]} - ${t.spacing[4]}); }
}
@media (max-width: ${t.layout.breakpointSmall}) {
 .hangout-app .topbar { gap: ${t.spacing[3]}; }
 .hangout-app .nav { order: 3; width: 100%; }
 .hangout-app .nav-button { flex-direction: column; gap: ${t.spacing[1]}; padding: ${t.spacing[2]} ${t.spacing[1]}; }
 .map-workspace { grid-template-columns: minmax(0,1fr); height: calc(100dvh - ${t.spacing[24]} - ${t.spacing[24]}); min-height: calc(${t.spacing[24]} * 5); }
 .map-sidebar { display: none; }
 .map-overlays { inset-inline-start: ${t.spacing[2]}; inset-block-start: ${t.spacing[2]}; gap: ${t.spacing[2]}; }
 .map-switch { padding: ${t.spacing[2]}; gap: ${t.spacing[1]}; }
 .map-switch > svg { display: none; }
 .map-vibes { gap: ${t.spacing[1]}; }
 .map-vibe { padding: ${t.spacing[2]}; }
 .map-plan-dock { inset-inline: ${t.spacing[2]}; padding: ${t.spacing[3]}; }
 .dock-host > span:nth-child(2) { display: none; }
 .dock-meta { align-items: start; }
 .app-footnote > span:last-child { display: none; }
 .browse-banner { padding: ${t.spacing[6]}; }
 .browse-banner-note { display: none; }
 .detail-intro { align-items: start; flex-direction: column; }
}
`;
