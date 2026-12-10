import { tokens as t } from './design/tokens';

// All visual values are drawn from the approved tokens. Layout keywords are CSS mechanics.
// UI motion: hover/focus triggers color changes over uiDefault to clarify interactivity.
// No decorative entrance or perpetual animation. Reduced motion removes transitions.
export const styles = `
* { box-sizing: border-box; }
html { color-scheme: light; }
body { margin: ${t.spacing[0]}; color: ${t.colors.textPrimary}; background: ${t.colors.canvas}; font-family: ${t.fontFamilies.sans}; font-size: ${t.typeScale.body}; line-height: ${t.lineHeights.body}; }
button, input, select, textarea { font: inherit; }
button, a, input, select, textarea { -webkit-tap-highlight-color: ${t.colors.transparent}; }
button { cursor: pointer; }
button, a { transition: background-color ${t.motion.duration.uiDefault}ms ${t.motion.easing.standard}, color ${t.motion.duration.uiDefault}ms ${t.motion.easing.standard}; }
button:disabled { cursor: wait; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: ${t.borders.focus} solid ${t.colors.focusRing}; outline-offset: ${t.spacing[1]}; }
button, a { color: inherit; }
button { border: ${t.borders.thin} solid ${t.colors.transparent}; }
h1, h2, h3, p { margin: ${t.spacing[0]}; }
h1, h2, h3 { font-family: ${t.fontFamilies.display}; font-weight: ${t.fontWeights.heading}; line-height: ${t.lineHeights.heading}; }
h1 { font-size: ${t.typeScale.heading1}; }
h2 { font-size: ${t.typeScale.heading2}; }
h3 { font-size: ${t.typeScale.heading3}; }
svg { width: ${t.layout.icon}; height: ${t.layout.icon}; flex-shrink: 0; }
img { display: block; max-width: 100%; object-fit: cover; }
main, .topbar, .footer { max-width: ${t.layout.pageMax}; margin-inline: auto; }
.page { padding-inline: ${t.spacing[6]}; }
.topbar { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[6]}; padding-block: ${t.spacing[6]}; }
.brand { display: inline-flex; align-items: center; gap: ${t.spacing[2]}; padding: ${t.spacing[0]}; background: none; font-family: ${t.fontFamilies.display}; font-size: ${t.typeScale.heading3}; font-weight: ${t.fontWeights.heading}; line-height: ${t.lineHeights.heading}; text-decoration: none; }
.brand-mark { display: grid; place-items: center; width: ${t.layout.control}; height: ${t.layout.control}; border-radius: ${t.radii.pill}; background: ${t.colors.accent}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; }
.brand-mark svg { width: ${t.layout.iconLarge}; height: ${t.layout.iconLarge}; }
.nav { display: flex; align-items: center; gap: ${t.spacing[1]}; padding: ${t.spacing[1]}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.pill}; }
.nav-button, .chip { display: inline-flex; align-items: center; justify-content: center; gap: ${t.spacing[2]}; background: ${t.colors.transparent}; padding: ${t.spacing[2]} ${t.spacing[4]}; border-radius: ${t.radii.pill}; white-space: nowrap; }
.nav-button.active { background: ${t.colors.textPrimary}; color: ${t.colors.textOnAction}; }
.nav-button:not(.active):hover, .chip:hover { background: ${t.colors.surfaceSubtle}; }
.top-actions { display: flex; align-items: center; gap: ${t.spacing[3]}; }
.avatar { display: inline-grid; place-items: center; width: ${t.layout.avatar}; height: ${t.layout.avatar}; flex-shrink: 0; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.accent}; font-weight: ${t.fontWeights.emphasis}; }
.avatar-photo { width: ${t.layout.avatar}; height: ${t.layout.avatar}; border-radius: ${t.radii.pill}; }
.button { display: inline-flex; align-items: center; justify-content: center; gap: ${t.spacing[2]}; min-height: ${t.layout.control}; padding: ${t.spacing[2]} ${t.spacing[6]}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.textPrimary}; color: ${t.colors.textOnAction}; font-weight: ${t.fontWeights.emphasis}; text-decoration: none; }
.button:hover { background: ${t.colors.actionHover}; }
.button.accent { background: ${t.colors.accent}; color: ${t.colors.textPrimary}; }
.button.accent:hover { background: ${t.colors.surface}; }
.button.secondary { background: ${t.colors.surface}; color: ${t.colors.textPrimary}; }
.button.secondary:hover { background: ${t.colors.surfaceSubtle}; }
.button.danger { background: ${t.colors.brandStrong}; border-color: ${t.colors.brandStrong}; }
.button.wide { width: 100%; }
.icon-button { width: ${t.layout.control}; height: ${t.layout.control}; display: inline-grid; place-items: center; padding: ${t.spacing[0]}; border-radius: ${t.radii.pill}; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.border}; }
.icon-button:hover { background: ${t.colors.surfaceSubtle}; }
.hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: ${t.spacing[8]}; overflow: hidden; padding: ${t.spacing[12]}; border-radius: ${t.radii.large}; background-color: ${t.colors.brand}; background-image: linear-gradient(${t.colors.brandStrong} ${t.borders.thin}, ${t.colors.transparent} ${t.borders.thin}), linear-gradient(to right, ${t.colors.brandStrong} ${t.borders.thin}, ${t.colors.transparent} ${t.borders.thin}); background-size: ${t.spacing[16]} ${t.spacing[16]}; }
.hero h1 { color: ${t.colors.textOnAction}; margin-block: ${t.spacing[6]}; }
.eyebrow { display: inline-flex; gap: ${t.spacing[2]}; align-items: center; border-radius: ${t.radii.pill}; padding: ${t.spacing[1]} ${t.spacing[3]}; background: ${t.colors.surface}; font-weight: ${t.fontWeights.emphasis}; }
.hero-caption { display: inline-block; padding: ${t.spacing[2]} ${t.spacing[3]}; background: ${t.colors.surface}; border-radius: ${t.radii.small}; margin-bottom: ${t.spacing[6]}; }
.hero-art { position: relative; min-height: calc(${t.spacing[24]} + ${t.spacing[24]} + ${t.spacing[24]}); display: flex; align-items: center; justify-content: center; }
.hero-photo { width: calc(${t.spacing[24]} + ${t.spacing[24]} + ${t.spacing[16]}); height: calc(${t.spacing[24]} + ${t.spacing[24]} + ${t.spacing[8]}); border-radius: ${t.radii.large}; transform: rotate(${t.rotation.right}); border: ${t.borders.strong} solid ${t.colors.textPrimary}; overflow: hidden; background: ${t.colors.surface}; }
.hero-photo img { width: 100%; height: 100%; }
.hero-sticker { position: absolute; inset-inline-start: ${t.spacing[0]}; inset-block-end: ${t.spacing[0]}; display: grid; place-items: center; width: calc(${t.spacing[24]} + ${t.spacing[16]}); height: calc(${t.spacing[24]} + ${t.spacing[16]}); background: ${t.colors.accent}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; transform: rotate(${t.rotation.left}); text-align: center; }
.hero-ticket { position: absolute; inset-inline-end: ${t.spacing[0]}; inset-block-start: ${t.spacing[0]}; padding: ${t.spacing[3]} ${t.spacing[4]}; background: ${t.colors.surface}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.medium}; transform: rotate(${t.rotation.left}); display: flex; align-items: center; gap: ${t.spacing[3]}; }
.hero-ticket strong, .hero-ticket span { display: block; }
.hero-ticket strong { font-weight: ${t.fontWeights.heading}; }
.hero-ticket svg { width: ${t.layout.iconLarge}; height: ${t.layout.iconLarge}; }
.preview-strip { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: ${t.spacing[2]}; margin-top: ${t.spacing[4]}; color: ${t.colors.textSecondary}; }
.preview-strip p { display: flex; align-items: center; gap: ${t.spacing[2]}; }
.text-button { display: inline-flex; align-items: center; gap: ${t.spacing[2]}; padding: ${t.spacing[1]} ${t.spacing[0]}; border: none; background: none; text-decoration: underline; text-underline-offset: ${t.spacing[1]}; }
.section { padding-block: ${t.spacing[8]}; }
.section-heading { display: flex; justify-content: space-between; align-items: end; gap: ${t.spacing[4]}; margin-bottom: ${t.spacing[6]}; }
.section-heading p { margin-top: ${t.spacing[3]}; color: ${t.colors.textSecondary}; }
.search-box { display: flex; align-items: center; gap: ${t.spacing[2]}; min-height: ${t.layout.control}; padding: ${t.spacing[2]} ${t.spacing[4]}; background: ${t.colors.surface}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.pill}; }
.search-box input { width: 100%; min-width: 0; border: none; background: none; outline: none; }
.search-box:focus-within { outline: ${t.borders.focus} solid ${t.colors.focusRing}; outline-offset: ${t.spacing[1]}; }
.search-box input:focus-visible { outline: none; }
.toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: ${t.spacing[4]}; margin-bottom: ${t.spacing[6]}; }
.chips { display: flex; flex-wrap: wrap; gap: ${t.spacing[2]}; }
.chip { border: ${t.borders.thin} solid ${t.colors.border}; padding: ${t.spacing[2]} ${t.spacing[4]}; }
.chip.active { background: ${t.colors.accent}; border-color: ${t.colors.textPrimary}; }
.select-wrap { display: flex; gap: ${t.spacing[2]}; align-items: center; position: relative; }
.select-wrap select { appearance: none; cursor: pointer; background: ${t.colors.surface}; color: ${t.colors.textPrimary}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.pill}; padding: ${t.spacing[2]} ${t.spacing[8]} ${t.spacing[2]} ${t.spacing[4]}; }
.select-wrap svg { position: absolute; right: ${t.spacing[2]}; pointer-events: none; }
.event-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: ${t.spacing[6]}; }
.event-card { overflow: hidden; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.large}; background: ${t.colors.surface}; }
.event-image { position: relative; overflow: hidden; height: calc(${t.spacing[24]} + ${t.spacing[24]}); background: ${t.colors.surfaceSubtle}; }
.event-image img { width: 100%; height: 100%; }
.event-tag { position: absolute; inset-block-start: ${t.spacing[3]}; inset-inline-start: ${t.spacing[3]}; display: inline-flex; gap: ${t.spacing[1]}; align-items: center; background: ${t.colors.surface}; border-radius: ${t.radii.pill}; padding: ${t.spacing[1]} ${t.spacing[3]}; }
.event-tag.joined { background: ${t.colors.accent}; }
.event-content { padding: ${t.spacing[6]}; }
.event-meta { display: flex; align-items: center; flex-wrap: wrap; gap: ${t.spacing[2]}; color: ${t.colors.textSecondary}; }
.event-card h3 { margin-block: ${t.spacing[3]}; }
.title-button { padding: ${t.spacing[0]}; border: none; background: none; text-align: start; font: inherit; }
.title-button:hover { text-decoration: underline; text-underline-offset: ${t.spacing[1]}; }
.event-place { display: flex; align-items: center; gap: ${t.spacing[2]}; color: ${t.colors.textSecondary}; margin-bottom: ${t.spacing[6]}; }
.event-bottom { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[2]}; }
.event-bottom .button { padding-inline: ${t.spacing[4]}; }
.attendees { display: flex; align-items: center; gap: ${t.spacing[2]}; }
.host-dot { width: ${t.layout.avatar}; height: ${t.layout.avatar}; display: grid; place-items: center; border: ${t.borders.thin} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.surfaceSubtle}; font-weight: ${t.fontWeights.emphasis}; }
.muted { color: ${t.colors.textSecondary}; }
.empty-state { display: grid; justify-items: center; text-align: center; gap: ${t.spacing[4]}; padding: ${t.spacing[12]} ${t.spacing[6]}; background: ${t.colors.surfaceSubtle}; border-radius: ${t.radii.large}; }
.empty-state p { max-width: ${t.measures.body}; text-align: start; }
.notice { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[4]}; margin-top: ${t.spacing[4]}; padding: ${t.spacing[3]} ${t.spacing[4]}; border: ${t.borders.thin} solid ${t.colors.textPrimary}; background: ${t.colors.accent}; border-radius: ${t.radii.medium}; }
.notice.error { background: ${t.colors.surface}; border-color: ${t.colors.brandStrong}; color: ${t.colors.brandStrong}; }
.notice button { display: grid; place-items: center; border: none; background: none; padding: ${t.spacing[1]}; }
.people-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: ${t.spacing[4]}; }
.person-card { display: flex; align-items: center; gap: ${t.spacing[4]}; padding: ${t.spacing[6]}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.large}; }
.person-card .person-info { flex: 1; min-width: 0; }
.person-card .person-info p { color: ${t.colors.textSecondary}; }
.person-actions { display: flex; gap: ${t.spacing[2]}; flex-wrap: wrap; }
.person-actions .button { padding-inline: ${t.spacing[4]}; }
.subheading { margin-block: ${t.spacing[8]} ${t.spacing[4]}; }
.footer { padding-block: ${t.spacing[8]}; display: flex; justify-content: space-between; gap: ${t.spacing[4]}; color: ${t.colors.textSecondary}; }
.footer p { display: inline-flex; align-items: center; gap: ${t.spacing[2]}; }
dialog { width: calc(100% - ${t.spacing[8]}); max-width: ${t.layout.dialogMax}; max-height: calc(100dvh - ${t.spacing[8]}); padding: ${t.spacing[0]}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.large}; color: ${t.colors.textPrimary}; background: ${t.colors.surface}; }
dialog::backdrop { background: color-mix(in srgb, ${t.colors.textPrimary}, ${t.colors.transparent}); }
.dialog-header { display: flex; align-items: center; justify-content: space-between; gap: ${t.spacing[4]}; padding: ${t.spacing[6]}; }
.dialog-body { padding: ${t.spacing[0]} ${t.spacing[6]} ${t.spacing[6]}; }
.dialog-body > p { margin-bottom: ${t.spacing[4]}; }
.dialog-photo { width: 100%; height: calc(${t.spacing[24]} + ${t.spacing[24]}); margin-bottom: ${t.spacing[6]}; border-radius: ${t.radii.medium}; }
.form { display: grid; gap: ${t.spacing[4]}; }
.field { display: grid; gap: ${t.spacing[1]}; }
.field > span { font-weight: ${t.fontWeights.emphasis}; }
.field input, .field textarea, .field select { width: 100%; min-height: ${t.layout.control}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.medium}; padding: ${t.spacing[2]} ${t.spacing[3]}; color: ${t.colors.textPrimary}; background: ${t.colors.surface}; }
.field textarea { min-height: ${t.spacing[24]}; resize: vertical; }
.field select { appearance: none; padding-right: ${t.spacing[8]}; }
.field .select-wrap, .field .select-wrap select { width: 100%; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: ${t.spacing[4]}; }
.form-help, .form-error { margin: ${t.spacing[0]}; }
.form-help { color: ${t.colors.textSecondary}; }
.form-error { color: ${t.colors.brandStrong}; }
.detail-list { display: grid; gap: ${t.spacing[3]}; margin-block: ${t.spacing[6]}; }
.detail-list p { display: flex; align-items: center; gap: ${t.spacing[3]}; }
.detail-actions { display: flex; gap: ${t.spacing[3]}; flex-wrap: wrap; }
.auth-toggle { display: flex; justify-content: center; margin-top: ${t.spacing[4]}; }
.loading { padding: ${t.spacing[12]}; text-align: center; }
.sr-only { position: absolute; width: ${t.borders.thin}; height: ${t.borders.thin}; padding: ${t.spacing[0]}; margin: ${t.spacing[0]}; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: none; }
.language-select { display: inline-flex; align-items: center; gap: ${t.spacing[1]}; min-height: ${t.layout.control}; padding: ${t.spacing[1]} ${t.spacing[2]}; border: ${t.borders.thin} solid ${t.colors.border}; border-radius: ${t.radii.pill}; background: ${t.colors.surface}; }
.language-select svg { width: ${t.layout.icon}; height: ${t.layout.icon}; }
.language-select select { border: none; background: none; color: inherit; padding: ${t.spacing[0]} ${t.spacing[1]}; cursor: pointer; font-size: ${t.typeScale.body}; }
.auth-oauth { display: grid; gap: ${t.spacing[3]}; margin-bottom: ${t.spacing[4]}; }
.auth-divider { display: flex; justify-content: center; color: ${t.colors.textSecondary}; }
.bottom-nav { display: none; }
.sidebar-intro p, .browse-banner h1 { white-space: pre-line; }
html[lang="ar"] body, html[lang="ar"] button, html[lang="ar"] input, html[lang="ar"] select, html[lang="ar"] textarea { font-family: ${t.fontFamilies.arabic}; line-height: ${t.lineHeights.arabicBody}; }
html[lang="ar"] h1, html[lang="ar"] h2, html[lang="ar"] h3 { font-family: ${t.fontFamilies.arabic}; font-weight: ${t.fontWeights.arabicHeading}; line-height: ${t.lineHeights.arabicHeading}; }
@media (max-width: ${t.layout.breakpointLarge}) {
 .topbar { flex-wrap: wrap; }
 .topbar .nav { order: 3; margin-inline: auto; }
 .hero { padding: ${t.spacing[8]}; gap: ${t.spacing[4]}; }
 .hero-art { min-width: 0; }
 .hero-ticket { position: static; }
 .hero-art { flex-direction: column; gap: ${t.spacing[4]}; }
 .hero-sticker { inset-inline-start: auto; inset-inline-end: ${t.spacing[0]}; }
 .event-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
 .people-grid { grid-template-columns: 1fr; }
}
@media (max-width: ${t.layout.breakpointSmall}) {
 .page { padding-inline: ${t.spacing[4]}; padding-bottom: calc(${t.layout.bottomNav} + env(safe-area-inset-bottom)); }
 .map-page { padding-bottom: 0; }
 h1 { font-size: ${t.typeScale.heading2}; }
 .bottom-nav { position: fixed; inset-inline: ${t.spacing[0]}; inset-block-end: ${t.spacing[0]}; z-index: 40; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: ${t.spacing[1]} ${t.spacing[2]} calc(${t.spacing[1]} + env(safe-area-inset-bottom)); background: ${t.colors.surface}; border-block-start: ${t.borders.thin} solid ${t.colors.border}; }
 .bottom-nav-button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${t.spacing[1]}; min-height: ${t.layout.control}; padding: ${t.spacing[1]}; background: none; border: none; border-radius: ${t.radii.medium}; color: ${t.colors.textSecondary}; }
 .bottom-nav-button.active { color: ${t.colors.textPrimary}; }
 .bottom-nav-button svg { width: ${t.layout.icon}; height: ${t.layout.icon}; }
 .bottom-nav-create { color: ${t.colors.textPrimary}; }
 .bottom-nav-create-mark { display: grid; place-items: center; width: ${t.layout.control}; height: ${t.layout.control}; border: ${t.borders.strong} solid ${t.colors.textPrimary}; border-radius: ${t.radii.pill}; background: ${t.colors.accent}; }
 .topbar { gap: ${t.spacing[3]}; padding-block: ${t.spacing[4]}; }
 .top-actions .create-label { display: none; }
 .top-actions .button { padding-inline: ${t.spacing[3]}; }
 .nav { width: 100%; justify-content: space-between; }
 .nav-button { flex: 1; padding-inline: ${t.spacing[2]}; }
 .hero { grid-template-columns: 1fr; padding: ${t.spacing[6]}; }
 .hero h1 { margin-block: ${t.spacing[4]}; }
 .hero-art { display: none; }
 .hero-caption { margin-bottom: ${t.spacing[4]}; }
 .section-heading { align-items: start; flex-direction: column; }
 .search-box { width: 100%; }
 .toolbar { align-items: stretch; }
 .event-grid { grid-template-columns: 1fr; }
 .section { padding-block: ${t.spacing[6]}; }
 .person-card { flex-wrap: wrap; padding: ${t.spacing[4]}; }
 .person-actions { width: 100%; }
 .footer { flex-direction: column; }
 .form-row { grid-template-columns: 1fr; }
 .dialog-header { padding: ${t.spacing[4]}; }
 .dialog-body { padding: ${t.spacing[0]} ${t.spacing[4]} ${t.spacing[4]}; }
 .preview-strip p { align-items: start; }
}
@media ${t.motion.reducedMotionQuery} {
 *, *::before, *::after { transition-duration: ${t.motion.duration.reduced}ms !important; animation-duration: ${t.motion.duration.reduced}ms !important; }
}
`;
