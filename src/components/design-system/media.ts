// The two screen questions JS asks (ADR-0009, ADR-0017). Each is spelled here once; CSS spells the same two in
// globals.css. Target size is a third question (any touch pointer) and lives only in CSS.

// Layout: the wide shell with the sidebar and the inset panel. Same breakpoint as Tailwind's lg:.
export const WIDE_LAYOUT = '(min-width: 1024px)'

// Desktop layers: a record opens as a Peek, menus drop down, preview cards appear on hover. A tablet finger at 1024 px
// keeps phone behaviour.
export const DESKTOP_POINTER = '(min-width: 1024px) and (pointer: fine)'
