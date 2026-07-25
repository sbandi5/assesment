"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  KanbanSquare,
  ListChecks,
  Plus,
  Search,
  Table2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MetricCard } from "@/components/cards";
import { NoTasks } from "@/components/feedback/states";
import { CardSkeleton } from "@/components/feedback/skeletons";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  assignees,
  clients,
  initialTasks,
  priorities,
  taskStatuses,
  taxReturns,
  type TaskRecord,
  type TaskStatus,
} from "./mock-data";
import { TaskDialog } from "./task-dialog";

type View = "table" | "board";

const priorityVariant = {
  Low: "secondary",
  Medium: "info",
  High: "warning",
  Critical: "destructive",
} as const;

const statusVariant = {
  "To do": "secondary",
  "In progress": "info",
  Blocked: "destructive",
  "In review": "warning",
  Completed: "success",
} as const;

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange(value: string): void;
}) {
  return (
    <label className="text-muted-foreground text-xs">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-card text-foreground h-9 max-w-44 rounded-lg border px-2.5 text-xs"
        aria-label={label}
      >
        <option value="">All {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function TaskTable({
  tasks,
  updateStatus,
}: {
  tasks: TaskRecord[];
  updateStatus(id: string, status: TaskStatus): void;
}) {
  if (!tasks.length) return <NoTasks />;
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] text-sm">
          <thead className="bg-muted/70 text-muted-foreground text-left text-[11px] tracking-wide uppercase">
            <tr>
              {[
                "Task",
                "Client",
                "Tax return",
                "Assignee",
                "Priority",
                "Status",
                "Due date",
                "Created date",
                "Actions",
              ].map((heading) => (
                <th key={heading} className="border-b px-4 py-3 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-muted/35 border-b last:border-0">
                <td className="max-w-64 px-4 py-3.5">
                  <Link href={`/tasks/${task.id}`} className="font-semibold hover:underline">
                    {task.title}
                  </Link>
                  <p className="text-muted-foreground mt-1 text-xs">{task.id}</p>
                </td>
                <td className="px-4 py-3.5">{task.client}</td>
                <td className="text-muted-foreground px-4 py-3.5 text-xs">{task.taxReturn}</td>
                <td className="px-4 py-3.5">{task.assignee}</td>
                <td className="px-4 py-3.5">
                  <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={statusVariant[task.status]}>{task.status}</Badge>
                </td>
                <td className="px-4 py-3.5 tabular-nums">{task.dueDate}</td>
                <td className="text-muted-foreground px-4 py-3.5 tabular-nums">
                  {task.createdDate}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Change status for ${task.title}`}
                    value={task.status}
                    onChange={(event) => updateStatus(task.id, event.target.value as TaskStatus)}
                    className="bg-card h-8 rounded-md border px-2 text-xs"
                  >
                    {taskStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function TaskBoard({
  tasks,
  updateStatus,
}: {
  tasks: TaskRecord[];
  updateStatus(id: string, status: TaskStatus): void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {taskStatuses.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section key={status} className="bg-muted/35 min-w-0 rounded-xl border p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">{status}</h2>
              <Badge variant="secondary">{columnTasks.length}</Badge>
            </div>
            <div className="space-y-2">
              {columnTasks.length ? (
                columnTasks.map((task) => (
                  <motion.article
                    layout
                    key={task.id}
                    className="bg-card rounded-lg border p-3 shadow-[var(--shadow-sm)]"
                  >
                    <Link
                      href={`/tasks/${task.id}`}
                      className="text-sm font-semibold hover:underline"
                    >
                      {task.title}
                    </Link>
                    <p className="text-muted-foreground mt-2 truncate text-xs">{task.client}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
                      <span className="text-muted-foreground text-[10px]">{task.dueDate}</span>
                    </div>
                    <select
                      aria-label={`Move ${task.title}`}
                      value={task.status}
                      onChange={(event) => updateStatus(task.id, event.target.value as TaskStatus)}
                      className="bg-card mt-3 h-8 w-full rounded-md border px-2 text-xs"
                    >
                      {taskStatuses.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </motion.article>
                ))
              ) : (
                <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-xs">
                  No tasks
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function TaskListWorkspace() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<TaskRecord[]>(initialTasks);
  const [view, setView] = useState<View>("table");
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    assignee: "",
    client: "",
    taxReturn: "",
    dueDate: "",
  });

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 500);
    return () => window.clearTimeout(timeout);
  }, []);

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const search = `${task.title} ${task.client} ${task.assignee}`.toLowerCase();
        return (
          search.includes(query.toLowerCase()) &&
          (!filters.status || task.status === filters.status) &&
          (!filters.priority || task.priority === filters.priority) &&
          (!filters.assignee || task.assignee === filters.assignee) &&
          (!filters.client || task.client === filters.client) &&
          (!filters.taxReturn || task.taxReturn === filters.taxReturn) &&
          (!filters.dueDate || task.dueDate === filters.dueDate)
        );
      }),
    [filters, query, tasks],
  );

  const updateStatus = (id: string, status: TaskStatus) =>
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, status } : task)));

  return (
    <ContentContainer className="max-w-[1580px] space-y-6">
      <PageHeader
        eyebrow="Workflow"
        title="Tasks"
        description="Coordinate ownership, deadlines, and review work across every engagement."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              className="bg-card hover:bg-muted inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold"
            >
              <Bell className="size-4" /> Notifications
            </Link>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" /> Create task
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Open tasks"
            value={String(tasks.filter((task) => task.status !== "Completed").length)}
            detail="Across 4 active engagements"
            icon={ListChecks}
          />
          <MetricCard
            label="Due today"
            value="1"
            detail="Highest priority first"
            icon={CalendarClock}
          />
          <MetricCard
            label="Overdue"
            value="1"
            detail="Requires immediate attention"
            icon={AlertTriangle}
          />
          <MetricCard
            label="Completed this week"
            value="7"
            detail="Up 16% from last week"
            icon={CheckCircle2}
          />
        </div>
      )}

      <Card className="p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1 lg:max-w-xs">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tasks..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-1 flex-wrap gap-2">
            <FilterSelect
              label="Status"
              value={filters.status}
              options={taskStatuses}
              onChange={(status) => setFilters({ ...filters, status })}
            />
            <FilterSelect
              label="Priority"
              value={filters.priority}
              options={priorities}
              onChange={(priority) => setFilters({ ...filters, priority })}
            />
            <FilterSelect
              label="Assignee"
              value={filters.assignee}
              options={assignees}
              onChange={(assignee) => setFilters({ ...filters, assignee })}
            />
            <FilterSelect
              label="Client"
              value={filters.client}
              options={clients}
              onChange={(client) => setFilters({ ...filters, client })}
            />
            <FilterSelect
              label="Tax return"
              value={filters.taxReturn}
              options={taxReturns}
              onChange={(taxReturn) => setFilters({ ...filters, taxReturn })}
            />
            <label className="sr-only" htmlFor="due-date-filter">
              Due date
            </label>
            <Input
              id="due-date-filter"
              type="date"
              value={filters.dueDate}
              onChange={(event) => setFilters({ ...filters, dueDate: event.target.value })}
              className="h-9 w-auto text-xs"
            />
          </div>
          <div className="bg-muted flex rounded-lg p-1">
            <Button
              variant={view === "table" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
            >
              <Table2 className="size-4" /> Table
            </Button>
            <Button
              variant={view === "board" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("board")}
              aria-pressed={view === "board"}
            >
              <KanbanSquare className="size-4" /> Board
            </Button>
          </div>
        </div>
      </Card>

      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {view === "table" ? (
            <TaskTable tasks={filteredTasks} updateStatus={updateStatus} />
          ) : (
            <TaskBoard tasks={filteredTasks} updateStatus={updateStatus} />
          )}
        </motion.div>
      </AnimatePresence>

      <TaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={(values) =>
          setTasks((current) => [
            {
              id: `task-${1043 + current.length}`,
              ...values,
              description: values.description,
              status: "To do",
              createdDate: "2026-07-24",
              createdBy: "Alex Morgan",
              checklist: values.checklist.map((item, index) => ({
                id: `new-${index}`,
                label: item.label,
                complete: false,
              })),
            },
            ...current,
          ])
        }
      />
    </ContentContainer>
  );
}
