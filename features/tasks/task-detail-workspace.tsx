"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FileText,
  Link2,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Send,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NoTasks } from "@/components/feedback/states";
import { ContentContainer } from "@/components/layout/content-container";
import { ActivityTimeline } from "@/components/timeline";
import { StatusStepper } from "@/components/workflow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { assignees, getTask, taskStatuses, type TaskRecord } from "./mock-data";
import { TaskDialog } from "./task-dialog";

const priorityVariant = {
  Low: "secondary",
  Medium: "info",
  High: "warning",
  Critical: "destructive",
} as const;

function DetailItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof CalendarDays;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 py-3">
      <Icon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <dt className="text-muted-foreground text-xs">{label}</dt>
        <dd className="mt-1 text-sm font-medium">{children}</dd>
      </div>
    </div>
  );
}

export function TaskDetailWorkspace({ taskId }: { taskId: string }) {
  const [task, setTask] = useState<TaskRecord>(() => ({ ...getTask(taskId) }));
  const [deleted, setDeleted] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([
    {
      id: "comment-1",
      author: "Priya Shah",
      body: "The variance appears to come from a mid-year payroll correction. Please verify Box 2 before closing.",
      time: "Today at 9:42 AM",
    },
    {
      id: "comment-2",
      author: "Alex Morgan",
      body: "Payroll summary received. I am reconciling the withholding amount now.",
      time: "Today at 10:18 AM",
    },
  ]);
  const [attachments, setAttachments] = useState([
    { name: task.linkedDocument, detail: "PDF · 248 KB" },
    { name: "Payroll reconciliation.xlsx", detail: "Spreadsheet · 82 KB" },
  ]);

  if (deleted) {
    return (
      <ContentContainer>
        <NoTasks />
        <div className="mt-4 text-center">
          <Link href="/tasks" className="text-primary text-sm font-semibold">
            Return to task list
          </Link>
        </div>
      </ContentContainer>
    );
  }

  const completedChecklist = task.checklist.filter((item) => item.complete).length;
  const checklistProgress = task.checklist.length
    ? Math.round((completedChecklist / task.checklist.length) * 100)
    : 0;
  const currentStatus = Math.max(0, taskStatuses.indexOf(task.status));

  return (
    <ContentContainer className="max-w-[1480px] space-y-6">
      <Link
        href="/tasks"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft className="size-4" /> Back to tasks
      </Link>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline">{task.id}</Badge>
            <Badge variant={priorityVariant[task.priority]}>{task.priority} priority</Badge>
            <Badge variant={task.status === "Completed" ? "success" : "info"}>{task.status}</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{task.title}</h1>
          <p className="text-muted-foreground mt-2 max-w-3xl text-sm leading-6">
            {task.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setReassignOpen(true)}>
            <Users className="size-4" /> Reassign
          </Button>
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" /> Edit
          </Button>
          <Button
            onClick={() => setTask((current) => ({ ...current, status: "Completed" }))}
            disabled={task.status === "Completed"}
          >
            <CheckCircle2 className="size-4" /> Mark complete
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete task"
          >
            <Trash2 className="text-destructive size-4" />
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Workflow status</CardTitle>
        </CardHeader>
        <CardContent>
          <StatusStepper steps={taskStatuses} current={currentStatus} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Checklist</CardTitle>
              <Badge variant="secondary">
                {completedChecklist}/{task.checklist.length}
              </Badge>
            </CardHeader>
            <CardContent>
              <Progress value={checklistProgress} label="Task progress" className="mb-4" />
              <div className="divide-y">
                {task.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="hover:bg-muted/40 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={item.complete}
                      onChange={() =>
                        setTask((current) => ({
                          ...current,
                          checklist: current.checklist.map((check) =>
                            check.id === item.id ? { ...check, complete: !check.complete } : check,
                          ),
                        }))
                      }
                      className="accent-primary size-4"
                    />
                    <span
                      className={cn(
                        "text-sm",
                        item.complete && "text-muted-foreground line-through",
                      )}
                    >
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {comments.map((item) => (
                <article key={item.id} className="flex gap-3">
                  <span className="bg-secondary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                    {item.author
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div className="bg-muted/55 min-w-0 flex-1 rounded-xl p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold">{item.author}</p>
                      <time className="text-muted-foreground text-[10px]">{item.time}</time>
                    </div>
                    <p className="text-muted-foreground mt-1 text-sm leading-6">{item.body}</p>
                  </div>
                </article>
              ))}
              <div className="flex items-end gap-2 border-t pt-4">
                <Textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Add a comment…"
                  aria-label="Comment"
                  className="min-h-20"
                />
                <Button
                  size="icon"
                  disabled={!comment.trim()}
                  aria-label="Post comment"
                  onClick={() => {
                    setComments((current) => [
                      ...current,
                      {
                        id: `comment-${current.length + 1}`,
                        author: "Alex Morgan",
                        body: comment,
                        time: "Just now",
                      },
                    ]);
                    setComment("");
                  }}
                >
                  <Send className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Attachments</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setAttachments((current) => [
                    ...current,
                    { name: `Review note ${current.length + 1}.pdf`, detail: "PDF · UI only" },
                  ])
                }
              >
                <Paperclip className="size-3.5" /> Attach file
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {attachments.map((attachment) => (
                <button
                  key={attachment.name}
                  className="hover:bg-muted/50 flex w-full items-center gap-3 rounded-lg border p-3 text-left"
                >
                  <span className="bg-secondary flex size-9 items-center justify-center rounded-lg">
                    <FileText className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{attachment.name}</span>
                    <span className="text-muted-foreground text-xs">{attachment.detail}</span>
                  </span>
                  <Link2 className="text-muted-foreground size-4" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Task details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="divide-y">
                <DetailItem icon={MoreHorizontal} label="Status">
                  {task.status}
                </DetailItem>
                <DetailItem icon={CheckCircle2} label="Priority">
                  {task.priority}
                </DetailItem>
                <DetailItem icon={CalendarDays} label="Due date">
                  {task.dueDate}
                </DetailItem>
                <DetailItem icon={UserRound} label="Assignee">
                  {task.assignee}
                </DetailItem>
                <DetailItem icon={Users} label="Client">
                  {task.client}
                </DetailItem>
                <DetailItem icon={Link2} label="Linked return">
                  {task.taxReturn}
                </DetailItem>
                <DetailItem icon={FileText} label="Linked document">
                  {task.linkedDocument}
                </DetailItem>
                <DetailItem icon={UserRound} label="Created by">
                  {task.createdBy}
                </DetailItem>
                <DetailItem icon={CalendarDays} label="Created date">
                  {task.createdDate}
                </DetailItem>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityTimeline
                items={[
                  {
                    id: "a1",
                    title: "Task moved to in progress",
                    description: "Alex Morgan changed the status",
                    time: "Today · 9:12 AM",
                    complete: true,
                  },
                  {
                    id: "a2",
                    title: "Document linked",
                    description: task.linkedDocument,
                    time: "Yesterday · 3:41 PM",
                    complete: true,
                  },
                  {
                    id: "a3",
                    title: "Task created",
                    description: `Created by ${task.createdBy}`,
                    time: task.createdDate,
                    complete: true,
                  },
                ]}
              />
            </CardContent>
          </Card>
        </aside>
      </div>

      <TaskDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        task={task}
        onSubmit={(values) =>
          setTask((current) => ({
            ...current,
            ...values,
            checklist: values.checklist.map((item, index) => ({
              id: current.checklist[index]?.id ?? `edit-${index}`,
              label: item.label,
              complete: current.checklist[index]?.complete ?? false,
            })),
          }))
        }
      />

      <Dialog open={reassignOpen} onOpenChange={setReassignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-semibold">Reassign task</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Choose the person responsible for the next action.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {assignees.map((assignee) => (
              <button
                key={assignee}
                onClick={() => {
                  setTask((current) => ({ ...current, assignee }));
                  setReassignOpen(false);
                }}
                className={cn(
                  "hover:bg-muted flex w-full items-center gap-3 rounded-lg border p-3 text-left",
                  task.assignee === assignee && "border-primary bg-accent/50",
                )}
              >
                <span className="bg-secondary flex size-8 items-center justify-center rounded-full text-xs font-semibold">
                  {assignee
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>
                <span className="text-sm font-medium">{assignee}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-semibold">Delete this task?</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              This local demonstration will remove the task from the current view.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => setDeleted(true)}>
              <Trash2 className="size-4" /> Delete task
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
