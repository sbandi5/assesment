export type TaskStatus = "To do" | "In progress" | "Blocked" | "In review" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High" | "Critical";

export interface TaskRecord {
  id: string;
  title: string;
  description: string;
  client: string;
  taxReturn: string;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdDate: string;
  linkedDocument: string;
  createdBy: string;
  checklist: Array<{ id: string; label: string; complete: boolean }>;
}

export const taskStatuses: TaskStatus[] = [
  "To do",
  "In progress",
  "Blocked",
  "In review",
  "Completed",
];
export const priorities: TaskPriority[] = ["Low", "Medium", "High", "Critical"];
export const assignees = ["Alex Morgan", "Priya Shah", "Jordan Lee", "Morgan Reed"];
export const clients = ["Bennett Household", "Hartwell Design", "Maya Chen", "Northstar Labs"];
export const taxReturns = [
  "2025 Individual · 1040",
  "2025 Partnership · 1065",
  "2025 S Corporation · 1120-S",
  "2024 Amended · 1040-X",
];
export const documents = [
  "W-2 · Northwind Systems.pdf",
  "2025 Consolidated 1099.pdf",
  "Q2 estimated payments.pdf",
  "Partner K-1 package.pdf",
];

export const initialTasks: TaskRecord[] = [
  {
    id: "task-1042",
    title: "Review W-2 wage variance",
    description:
      "Validate the wage variance flagged during document review and confirm the corrected amount before the return moves to final review.",
    client: "Bennett Household",
    taxReturn: "2025 Individual · 1040",
    assignee: "Alex Morgan",
    priority: "Critical",
    status: "In progress",
    dueDate: "2026-07-24",
    createdDate: "2026-07-18",
    linkedDocument: "W-2 · Northwind Systems.pdf",
    createdBy: "Priya Shah",
    checklist: [
      { id: "check-1", label: "Compare Box 1 wages with payroll summary", complete: true },
      { id: "check-2", label: "Confirm federal withholding amount", complete: false },
      { id: "check-3", label: "Document reviewer conclusion", complete: false },
    ],
  },
  {
    id: "task-1041",
    title: "Confirm estimated tax payments",
    description: "Reconcile quarterly payment confirmations against the client organizer.",
    client: "Maya Chen",
    taxReturn: "2025 Individual · 1040",
    assignee: "Priya Shah",
    priority: "High",
    status: "To do",
    dueDate: "2026-07-25",
    createdDate: "2026-07-19",
    linkedDocument: "Q2 estimated payments.pdf",
    createdBy: "Alex Morgan",
    checklist: [
      { id: "check-1", label: "Verify Q1 payment", complete: false },
      { id: "check-2", label: "Verify Q2 payment", complete: false },
    ],
  },
  {
    id: "task-1039",
    title: "Request missing partner K-1",
    description: "Follow up with the client regarding the outstanding partner statement.",
    client: "Hartwell Design",
    taxReturn: "2025 Partnership · 1065",
    assignee: "Jordan Lee",
    priority: "High",
    status: "Blocked",
    dueDate: "2026-07-22",
    createdDate: "2026-07-15",
    linkedDocument: "Partner K-1 package.pdf",
    createdBy: "Alex Morgan",
    checklist: [{ id: "check-1", label: "Send client request", complete: true }],
  },
  {
    id: "task-1036",
    title: "Review officer compensation",
    description: "Complete reasonableness review for officer compensation.",
    client: "Northstar Labs",
    taxReturn: "2025 S Corporation · 1120-S",
    assignee: "Morgan Reed",
    priority: "Medium",
    status: "In review",
    dueDate: "2026-07-29",
    createdDate: "2026-07-13",
    linkedDocument: "2025 Consolidated 1099.pdf",
    createdBy: "Priya Shah",
    checklist: [{ id: "check-1", label: "Complete benchmark comparison", complete: true }],
  },
  {
    id: "task-1032",
    title: "Finalize extension payment memo",
    description: "Record the approved extension recommendation in the engagement file.",
    client: "Bennett Household",
    taxReturn: "2024 Amended · 1040-X",
    assignee: "Alex Morgan",
    priority: "Low",
    status: "Completed",
    dueDate: "2026-07-21",
    createdDate: "2026-07-10",
    linkedDocument: "Q2 estimated payments.pdf",
    createdBy: "Jordan Lee",
    checklist: [{ id: "check-1", label: "Attach approved memo", complete: true }],
  },
];

export function getTask(taskId: string) {
  return initialTasks.find((task) => task.id === taskId) ?? initialTasks[0];
}
