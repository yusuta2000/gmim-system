import { TaskRejectPage } from '@/features/tasks/components/task-reject-page'

// The phone's reject step for a task (D2b). The desktop asks the reason in a dialog on the record.
export default async function TaskRejectRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TaskRejectPage id={id} />
}
