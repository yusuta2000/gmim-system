// The design system's parts (spec §4.0). Screens compose these; they never copy them. Parts take plain props and know
// no API type: a screen turns its DTO into a part's props.
export { NavItem, type NavItemProps } from './nav-item'
export { PageHeader } from './page-header'
export { SectionLabel } from './section-label'
export { Status, StatusTag, StatusText, type StatusProps } from './status'
export { Row, type RowProps } from './row'
export { EmptyLine } from './empty-line'
export { ErrorBlock } from './error-block'
export { ListSkeleton, RecordSkeleton } from './skeletons'
