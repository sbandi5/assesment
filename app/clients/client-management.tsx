"use client";

import type { ColumnDef } from "@tanstack/react-table";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, FilterBar } from "@/components/tables";
import { ContentContainer } from "@/components/layout/content-container";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/cards";
import { ActivityTimeline } from "@/components/timeline";

type ClientStatus = "Active" | "In review" | "Awaiting documents" | "Completed";

interface ClientRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  taxYear: number;
  status: ClientStatus;
  cpa: string;
  createdAt: string;
  entity: string;
  initials: string;
}

const initialClients: ClientRecord[] = [
  {
    id: "CL-1042",
    name: "Summit Ridge Partners",
    email: "finance@summitridge.co",
    phone: "(303) 555-0184",
    taxYear: 2025,
    status: "In review",
    cpa: "Maya Chen",
    createdAt: "Jul 18, 2026",
    entity: "Partnership",
    initials: "SR",
  },
  {
    id: "CL-1041",
    name: "Harbor & Pine Studio",
    email: "jordan@harborpine.com",
    phone: "(415) 555-0128",
    taxYear: 2025,
    status: "Awaiting documents",
    cpa: "Elena Ruiz",
    createdAt: "Jul 16, 2026",
    entity: "S Corporation",
    initials: "HP",
  },
  {
    id: "CL-1039",
    name: "Northstar Medical Group",
    email: "ap@northstarmedical.com",
    phone: "(720) 555-0171",
    taxYear: 2025,
    status: "Active",
    cpa: "Marcus Reed",
    createdAt: "Jul 12, 2026",
    entity: "C Corporation",
    initials: "NM",
  },
  {
    id: "CL-1038",
    name: "Avery Thompson",
    email: "avery.t@example.com",
    phone: "(206) 555-0196",
    taxYear: 2025,
    status: "Completed",
    cpa: "Maya Chen",
    createdAt: "Jul 09, 2026",
    entity: "Individual",
    initials: "AT",
  },
  {
    id: "CL-1035",
    name: "Cedarline Construction",
    email: "books@cedarline.com",
    phone: "(970) 555-0145",
    taxYear: 2025,
    status: "Active",
    cpa: "Elena Ruiz",
    createdAt: "Jul 03, 2026",
    entity: "LLC",
    initials: "CC",
  },
  {
    id: "CL-1032",
    name: "Bluebird Hospitality",
    email: "accounting@bluebirdhq.com",
    phone: "(312) 555-0160",
    taxYear: 2025,
    status: "In review",
    cpa: "Marcus Reed",
    createdAt: "Jun 28, 2026",
    entity: "Partnership",
    initials: "BH",
  },
  {
    id: "CL-1029",
    name: "Priya & Arun Mehta",
    email: "priya.mehta@example.com",
    phone: "(646) 555-0136",
    taxYear: 2025,
    status: "Awaiting documents",
    cpa: "Maya Chen",
    createdAt: "Jun 23, 2026",
    entity: "Individual",
    initials: "PM",
  },
  {
    id: "CL-1025",
    name: "Juniper Labs",
    email: "ops@juniperlabs.io",
    phone: "(512) 555-0119",
    taxYear: 2024,
    status: "Completed",
    cpa: "Elena Ruiz",
    createdAt: "Jun 15, 2026",
    entity: "C Corporation",
    initials: "JL",
  },
  {
    id: "CL-1021",
    name: "Westfield Design Co.",
    email: "hello@westfielddesign.co",
    phone: "(917) 555-0153",
    taxYear: 2025,
    status: "Active",
    cpa: "Marcus Reed",
    createdAt: "Jun 08, 2026",
    entity: "S Corporation",
    initials: "WD",
  },
  {
    id: "CL-1018",
    name: "Mateo Alvarez",
    email: "mateo.a@example.com",
    phone: "(305) 555-0188",
    taxYear: 2024,
    status: "Completed",
    cpa: "Maya Chen",
    createdAt: "May 30, 2026",
    entity: "Individual",
    initials: "MA",
  },
  {
    id: "CL-1014",
    name: "Alpine Peak Ventures",
    email: "tax@alpinepeak.vc",
    phone: "(303) 555-0107",
    taxYear: 2025,
    status: "In review",
    cpa: "Elena Ruiz",
    createdAt: "May 22, 2026",
    entity: "Partnership",
    initials: "AP",
  },
  {
    id: "CL-1009",
    name: "Orchard Street Foods",
    email: "finance@orchardstreet.com",
    phone: "(503) 555-0124",
    taxYear: 2024,
    status: "Completed",
    cpa: "Marcus Reed",
    createdAt: "May 14, 2026",
    entity: "LLC",
    initials: "OS",
  },
];

const statusVariant = {
  Active: "success",
  "In review": "info",
  "Awaiting documents": "warning",
  Completed: "secondary",
} as const;

const emptyDraft: Omit<ClientRecord, "id" | "initials" | "createdAt"> = {
  name: "",
  email: "",
  phone: "",
  taxYear: 2025,
  status: "Active",
  cpa: "Maya Chen",
  entity: "Individual",
};

export function ClientManagement() {
  const [clients, setClients] = useState(initialClients);
  const [statusFilter, setStatusFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);
  const [editor, setEditor] = useState<"create" | "edit" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClientRecord | null>(null);
  const [draft, setDraft] = useState(emptyDraft);

  const filteredClients = useMemo(
    () =>
      clients.filter(
        (client) =>
          (statusFilter === "all" || client.status === statusFilter) &&
          (yearFilter === "all" || String(client.taxYear) === yearFilter),
      ),
    [clients, statusFilter, yearFilter],
  );

  const openCreate = () => {
    setDraft(emptyDraft);
    setEditor("create");
  };
  const openEdit = (client: ClientRecord) => {
    setDraft({
      name: client.name,
      email: client.email,
      phone: client.phone,
      taxYear: client.taxYear,
      status: client.status,
      cpa: client.cpa,
      entity: client.entity,
    });
    setEditor("edit");
    setSelectedClient(client);
  };
  const saveClient = () => {
    if (!draft.name.trim() || !draft.email.trim()) return;
    if (editor === "edit" && selectedClient) {
      const updated = {
        ...selectedClient,
        ...draft,
        initials: getInitials(draft.name),
      };
      setClients((items) => items.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedClient(updated);
    } else {
      const created: ClientRecord = {
        ...draft,
        id: `CL-${1043 + clients.length}`,
        initials: getInitials(draft.name),
        createdAt: "Jul 24, 2026",
      };
      setClients((items) => [created, ...items]);
    }
    setEditor(null);
  };

  const columns: ColumnDef<ClientRecord>[] = [
    {
      accessorKey: "name",
      header: "Client name",
      size: 250,
      cell: ({ row }) => (
        <button
          className="group flex items-center gap-3 text-left"
          onClick={() => setSelectedClient(row.original)}
        >
          <Avatar alt={row.original.name} fallback={row.original.initials} className="size-8" />
          <span>
            <span className="group-hover:text-primary block font-semibold">
              {row.original.name}
            </span>
            <span className="text-muted-foreground text-xs">{row.original.entity}</span>
          </span>
        </button>
      ),
    },
    { accessorKey: "email", header: "Email", size: 220 },
    { accessorKey: "phone", header: "Phone", size: 160 },
    { accessorKey: "taxYear", header: "Tax year", size: 110 },
    {
      accessorKey: "status",
      header: "Status",
      size: 170,
      cell: ({ row }) => (
        <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge>
      ),
    },
    {
      accessorKey: "cpa",
      header: "Assigned CPA",
      size: 160,
      cell: ({ row }) => (
        <span className="flex items-center gap-2">
          <span className="bg-secondary flex size-6 items-center justify-center rounded-full text-[9px] font-semibold">
            {getInitials(row.original.cpa)}
          </span>
          {row.original.cpa}
        </span>
      ),
    },
    { accessorKey: "createdAt", header: "Created date", size: 140 },
    {
      id: "actions",
      header: "Actions",
      size: 90,
      enableSorting: false,
      cell: ({ row }) => (
        <ClientActions
          client={row.original}
          onView={() => setSelectedClient(row.original)}
          onEdit={() => openEdit(row.original)}
          onDelete={() => setDeleteTarget(row.original)}
        />
      ),
    },
  ];

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Client operations"
        title="Clients"
        description="Manage client relationships, filings, documents, and team assignments."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            New client
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total clients"
          value={String(clients.length)}
          icon={Users}
          detail="+3 this month"
        />
        <MetricCard
          label="Active engagements"
          value={String(clients.filter((client) => client.status === "Active").length)}
          icon={BriefcaseBusiness}
          detail="Across 2024–2025"
        />
        <MetricCard
          label="In review"
          value={String(clients.filter((client) => client.status === "In review").length)}
          icon={FileText}
          detail="CPA review required"
        />
        <MetricCard
          label="Awaiting documents"
          value={String(clients.filter((client) => client.status === "Awaiting documents").length)}
          icon={CalendarDays}
          detail="Follow-up recommended"
        />
      </div>

      <FilterBar>
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={["all", "Active", "In review", "Awaiting documents", "Completed"]}
        />
        <FilterSelect
          label="Tax year"
          value={yearFilter}
          onChange={setYearFilter}
          options={["all", "2025", "2024"]}
        />
        {(statusFilter !== "all" || yearFilter !== "all") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStatusFilter("all");
              setYearFilter("all");
            }}
          >
            Clear filters
          </Button>
        )}
        <span className="text-muted-foreground ml-auto text-xs">
          {filteredClients.length} client{filteredClients.length === 1 ? "" : "s"}
        </span>
      </FilterBar>

      <DataTable
        columns={columns}
        data={filteredClients}
        getRowId={(client) => client.id}
        emptyTitle="No clients match these filters"
      />

      <ClientDrawer
        client={selectedClient}
        open={Boolean(selectedClient) && !editor}
        onOpenChange={(open) => !open && setSelectedClient(null)}
        onEdit={() => selectedClient && openEdit(selectedClient)}
      />
      <ClientEditor
        mode={editor}
        draft={draft}
        onChange={setDraft}
        onClose={() => setEditor(null)}
        onSave={saveClient}
      />
      <DeleteClientDialog
        client={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          setClients((items) => items.filter((item) => item.id !== deleteTarget.id));
          if (selectedClient?.id === deleteTarget.id) setSelectedClient(null);
          setDeleteTarget(null);
        }}
      />
    </ContentContainer>
  );
}

function ClientActions({
  client,
  onView,
  onEdit,
  onDelete,
}: {
  client: ClientRecord;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={`Actions for ${client.name}`}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownTrigger>
      <DropdownContent align="end">
        <DropdownItem onSelect={onView}>
          <UserRound className="size-4" /> View details
        </DropdownItem>
        <DropdownItem onSelect={onEdit}>
          <Pencil className="size-4" /> Edit client
        </DropdownItem>
        <DropdownSeparator className="bg-border my-1 h-px" />
        <DropdownItem className="text-destructive" onSelect={onDelete}>
          <Trash2 className="size-4" /> Delete
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

function ClientDrawer({
  client,
  open,
  onOpenChange,
  onEdit,
}: {
  client: ClientRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
}) {
  if (!client) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!top-0 !right-0 !bottom-0 !left-auto !h-screen !w-full !max-w-[100vw] !translate-x-0 !translate-y-0 overflow-y-auto !rounded-none border-y-0 border-r-0 p-0 sm:!w-[560px] sm:!max-w-[35rem]">
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
          <div className="border-b p-6 pr-14">
            <div className="flex items-start gap-4">
              <Avatar alt={client.name} fallback={client.initials} className="size-12 text-sm" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-xl font-semibold">{client.name}</DialogTitle>
                <DialogDescription className="text-muted-foreground mt-1 text-sm">
                  {client.id} · {client.entity}
                </DialogDescription>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant={statusVariant[client.status]}>{client.status}</Badge>
                  <Badge variant="outline">Tax year {client.taxYear}</Badge>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Pencil className="size-3.5" />
                Edit
              </Button>
            </div>
          </div>
          <Tabs defaultValue="overview" className="p-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="returns">Returns</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-5">
              <Card className="divide-y">
                <DetailRow icon={Mail} label="Email" value={client.email} />
                <DetailRow icon={Phone} label="Phone" value={client.phone} />
                <DetailRow icon={UserRound} label="Assigned CPA" value={client.cpa} />
                <DetailRow icon={CalendarDays} label="Client since" value={client.createdAt} />
              </Card>
              <div className="grid grid-cols-2 gap-3">
                <MiniStat label="Open returns" value="2" />
                <MiniStat label="Documents" value="18" />
                <MiniStat label="Open tasks" value="3" />
                <MiniStat label="Last activity" value="2h ago" />
              </div>
            </TabsContent>
            <TabsContent value="returns" className="space-y-3">
              <RelatedItem
                icon={CircleDollarSign}
                title={`${client.taxYear} Federal return`}
                detail="Individual income tax · In review"
                href="/returns/RET-2024-0184"
              />
              <RelatedItem
                icon={Building2}
                title={`${client.taxYear} State return`}
                detail="Colorado · Draft"
                href="/returns"
              />
            </TabsContent>
            <TabsContent value="documents" className="space-y-3">
              <RelatedItem
                icon={FileText}
                title="W-2 · Alpine Systems"
                detail="Uploaded Jul 18 · Ready"
                href="/documents"
              />
              <RelatedItem
                icon={FileText}
                title="1099-INT · First Bank"
                detail="Uploaded Jul 16 · Reviewed"
                href="/documents"
              />
              <RelatedItem
                icon={FileText}
                title="Prior-year return"
                detail="Uploaded Jun 30 · Reference"
                href="/documents"
              />
            </TabsContent>
            <TabsContent value="activity">
              <ActivityTimeline
                items={[
                  {
                    id: "1",
                    title: "Client profile updated",
                    description: `${client.cpa} updated the engagement status.`,
                    time: "Today at 10:42 AM",
                    complete: true,
                  },
                  {
                    id: "2",
                    title: "Document review completed",
                    description: "Three source documents were approved.",
                    time: "Yesterday at 4:18 PM",
                    complete: true,
                  },
                  {
                    id: "3",
                    title: "Client reminder sent",
                    description: "Requested missing brokerage statement.",
                    time: "Jul 21 at 9:05 AM",
                  },
                ]}
              />
            </TabsContent>
          </Tabs>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}

function ClientEditor({
  mode,
  draft,
  onChange,
  onClose,
  onSave,
}: {
  mode: "create" | "edit" | null;
  draft: typeof emptyDraft;
  onChange: (draft: typeof emptyDraft) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Dialog open={Boolean(mode)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {mode === "edit" ? "Edit client" : "Create client"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            {mode === "edit"
              ? "Update this client’s profile and assignment."
              : "Add a client to the firm workspace."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Client name" className="sm:col-span-2">
            <Input
              autoFocus
              value={draft.name}
              onChange={(event) => onChange({ ...draft, name: event.target.value })}
              placeholder="Client or organization"
            />
          </FormField>
          <FormField label="Email">
            <Input
              type="email"
              value={draft.email}
              onChange={(event) => onChange({ ...draft, email: event.target.value })}
              placeholder="client@example.com"
            />
          </FormField>
          <FormField label="Phone">
            <Input
              value={draft.phone}
              onChange={(event) => onChange({ ...draft, phone: event.target.value })}
              placeholder="(555) 555-0123"
            />
          </FormField>
          <FormField label="Entity type">
            <NativeSelect
              value={draft.entity}
              onChange={(value) => onChange({ ...draft, entity: value })}
              options={["Individual", "LLC", "S Corporation", "C Corporation", "Partnership"]}
            />
          </FormField>
          <FormField label="Tax year">
            <NativeSelect
              value={String(draft.taxYear)}
              onChange={(value) => onChange({ ...draft, taxYear: Number(value) })}
              options={["2025", "2024"]}
            />
          </FormField>
          <FormField label="Status">
            <NativeSelect
              value={draft.status}
              onChange={(value) => onChange({ ...draft, status: value as ClientStatus })}
              options={["Active", "In review", "Awaiting documents", "Completed"]}
            />
          </FormField>
          <FormField label="Assigned CPA">
            <NativeSelect
              value={draft.cpa}
              onChange={(value) => onChange({ ...draft, cpa: value })}
              options={["Maya Chen", "Elena Ruiz", "Marcus Reed"]}
            />
          </FormField>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={!draft.name.trim() || !draft.email.trim()}>
            {mode === "edit" ? "Save changes" : "Create client"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DeleteClientDialog({
  client,
  onClose,
  onConfirm,
}: {
  client: ClientRecord | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={Boolean(client)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[28rem]">
        <DialogHeader>
          <span className="bg-destructive-soft text-destructive mb-2 flex size-10 items-center justify-center rounded-full">
            <Trash2 className="size-5" />
          </span>
          <DialogTitle className="text-lg font-semibold">Delete client?</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-6">
            This will remove <strong className="text-foreground">{client?.name}</strong> from this
            mock workspace. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Delete client
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="flex items-center gap-2 text-xs font-medium">
      <span className="text-muted-foreground">{label}</span>
      <NativeSelect value={value} onChange={onChange} options={options} compact />
    </label>
  );
}

function NativeSelect({
  value,
  onChange,
  options,
  compact,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  compact?: boolean;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`bg-card focus:border-ring rounded-lg border px-3 text-sm outline-none ${
        compact ? "h-8" : "h-10 w-full"
      }`}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option === "all" ? "All" : option}
        </option>
      ))}
    </select>
  );
}

function FormField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      <Icon className="text-muted-foreground size-4" />
      <span className="text-muted-foreground w-24 text-xs">{label}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{value}</span>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </Card>
  );
}

function RelatedItem({
  icon: Icon,
  title,
  detail,
  href,
}: {
  icon: typeof FileText;
  title: string;
  detail: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="bg-card hover:border-primary/40 flex w-full items-center gap-3 rounded-lg border p-4 text-left"
    >
      <span className="bg-secondary flex size-9 items-center justify-center rounded-lg">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="text-muted-foreground mt-0.5 block text-xs">{detail}</span>
      </span>
      <ChevronRight className="text-muted-foreground size-4" />
    </Link>
  );
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
