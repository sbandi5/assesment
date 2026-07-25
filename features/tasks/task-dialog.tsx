"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  assignees,
  clients,
  documents,
  priorities,
  taxReturns,
  type TaskRecord,
} from "./mock-data";

const taskFormSchema = z.object({
  title: z.string().trim().min(3, "Enter a descriptive task title."),
  description: z.string().trim().min(10, "Add a little more context."),
  client: z.string().min(1, "Select a client."),
  taxReturn: z.string().min(1, "Select a tax return."),
  assignee: z.string().min(1, "Select an assignee."),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  dueDate: z.string().min(1, "Select a due date."),
  linkedDocument: z.string().min(1, "Select a document."),
  checklist: z.array(z.object({ label: z.string().trim().min(1) })),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

const defaults: TaskFormValues = {
  title: "",
  description: "",
  client: "",
  taxReturn: "",
  assignee: "",
  priority: "Medium",
  dueDate: "",
  linkedDocument: "",
  checklist: [{ label: "" }],
};

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
      {error ? <span className="text-destructive block text-xs">{error}</span> : null}
    </label>
  );
}

export function TaskDialog({
  open,
  onOpenChange,
  task,
  onSubmit,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  task?: TaskRecord;
  onSubmit(values: TaskFormValues): void;
}) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    values: task
      ? {
          title: task.title,
          description: task.description,
          client: task.client,
          taxReturn: task.taxReturn,
          assignee: task.assignee,
          priority: task.priority,
          dueDate: task.dueDate,
          linkedDocument: task.linkedDocument,
          checklist: task.checklist.map((item) => ({ label: item.label })),
        }
      : defaults,
  });
  const checklist = useFieldArray({ control: form.control, name: "checklist" });
  const submit = form.handleSubmit((values) => {
    onSubmit(values);
    form.reset(defaults);
    onOpenChange(false);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-[42rem] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {task ? "Edit task" : "Create task"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            Add the ownership, due date, and linked work needed to move this task forward.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Title" error={form.formState.errors.title?.message}>
            <Input {...form.register("title")} autoFocus />
          </Field>
          <Field label="Description" error={form.formState.errors.description?.message}>
            <Textarea {...form.register("description")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Client", "client", clients],
              ["Tax return", "taxReturn", taxReturns],
              ["Assignee", "assignee", assignees],
              ["Priority", "priority", priorities],
              ["Linked document", "linkedDocument", documents],
            ].map(([label, name, options]) => (
              <Field
                key={name as string}
                label={label as string}
                error={form.formState.errors[name as keyof TaskFormValues]?.message as string}
              >
                <select
                  {...form.register(name as "client")}
                  className="bg-card h-10 w-full rounded-lg border px-3 text-sm"
                >
                  <option value="">Select {String(label).toLowerCase()}</option>
                  {(options as readonly string[]).map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </Field>
            ))}
            <Field label="Due date" error={form.formState.errors.dueDate?.message}>
              <Input type="date" {...form.register("dueDate")} />
            </Field>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Checklist items</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => checklist.append({ label: "" })}
              >
                <Plus className="size-3.5" /> Add item
              </Button>
            </div>
            {checklist.fields.map((field, index) => (
              <div key={field.id} className="flex gap-2">
                <Input
                  {...form.register(`checklist.${index}.label`)}
                  placeholder={`Checklist item ${index + 1}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove checklist item ${index + 1}`}
                  onClick={() => checklist.remove(index)}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{task ? "Save changes" : "Create task"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
