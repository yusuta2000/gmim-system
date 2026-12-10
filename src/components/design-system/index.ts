// The design system's parts (spec §4.0). Screens compose these; they never copy them. Parts take plain props and know
// no API type: a screen turns its DTO into a part's props.
export { NavItem, type NavItemProps } from './nav-item'
export { PageHeader } from './page-header'
export { SectionLabel } from './section-label'
export { SegmentedSwitch, type SegmentedSwitchProps } from './segmented-switch'
export { Status, StatusTag, StatusText, type StatusProps } from './status'
export { Row, type RowProps } from './row'
export { EmptyLine } from './empty-line'
export { ErrorBlock } from './error-block'
export { ListSkeleton, RecordSkeleton } from './skeletons'
export { RecordGrid, timeRange, type RecordGridProps, type RecordKeyRow, type RecordRow } from './record-grid'
export { ActionBar, ActionButtons, type Action, type ActionBarProps } from './action-bar'
export { FocusCard, type FocusCardProps } from './focus-card'
export { PointRow, type PointRowProps } from './point-row'
export { PersonRecord, type PersonRecordProps, type PersonBreakdownRow, type PersonTaskRow, type PersonContactRow } from './person-record'
export { DecisionDialog, type DecisionDialogProps } from './decision-dialog'
export { Menu, type MenuItem } from './menu'
export { notify, NoticeHost } from './notice'
export { BackLink, RecordActions, RecordClose, RecordContainer, RecordHeadClose, RecordMenu, recordHeadButton, useRecordHeadClose, type RecordContainerProps, type RecordMenuItem } from './record-container'
export { RecordMissing } from './record-missing'
export { HoverPreview } from './hover-preview'
export { useDesktopPointer, useQueueSplit, useWideLayout } from './use-desktop-pointer'
export { QueueLayout, QueueRecordFooter, type QueueLayoutProps } from './queue-layout'
export { MonthGrid, type MonthGridProps, type MonthGridEvent, type MonthGridEventCard, type MonthGridMonth, type MonthGridView } from './month-grid'
export { RosterGrid, type RosterGridProps, type RosterColumnHeaderProps, type RosterPersonCellProps, type RosterCellProps, type RosterItemProps, type RosterItemKind, type RosterItemStatus } from './roster-grid'
export { Field, FormError, fieldControl, fieldTextarea, fieldTextInset, type FieldControlProps } from './field'
export { DateField, type DateFieldProps } from './date-field'
export { TimeField, TIME_SLOTS, parseTimeText, computeEndTime, type TimeFieldProps } from './time-field'
export {
  DurationField,
  TASK_DURATION_OPTIONS,
  EXAM_DURATION_OPTIONS,
  parseDurationHours,
  formatDurationLabel,
  type DurationFieldProps,
  type DurationOption,
} from './duration-field'
export { RelatedTasks, firstView, type RelatedTaskRow, type RelatedTasksExpanded, type RelatedTasksProps } from './related-tasks'
