import { TaskDetailWorkspace } from "@/features/tasks/task-detail-workspace";

export default async function TaskDetailPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  return <TaskDetailWorkspace taskId={taskId} />;
}
