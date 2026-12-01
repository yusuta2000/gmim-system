import { TaskRecord } from '@/features/tasks/components/task-record-page'

// A task's own address: mail and notifications link here (ADR-0006 item 4).
export default async function TaskRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TaskRecord id={id} />
}
