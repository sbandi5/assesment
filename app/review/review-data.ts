export interface ReviewDocument {
  id: string;
  name: string;
  type: string;
  form: string;
  client: string;
  pages: number;
  size: string;
  status: "processing" | "ready" | "review" | "error";
  updatedAt: string;
  progress: number;
}

export interface ReviewRecommendation {
  id: string;
  field: string;
  label: string;
  confidence: number;
  originalValue: string;
  suggestedValue: string;
  explanation: string;
  evidence: {
    source: string;
    excerpt: string;
    page: number;
  };
  status: "pending" | "accepted" | "rejected" | "edited";
}

export const reviewDocuments: ReviewDocument[] = [
  {
    id: "doc-1040",
    name: "2024 Form 1040.pdf",
    type: "Form 1040",
    form: "Form 1040",
    client: "Olivia Martin",
    pages: 2,
    size: "1.8 MB",
    status: "review",
    updatedAt: "2 min ago",
    progress: 60,
  },
  {
    id: "doc-w2",
    name: "Acme Corp W-2.pdf",
    type: "Form W-2",
    form: "Form W-2",
    client: "Olivia Martin",
    pages: 1,
    size: "624 KB",
    status: "ready",
    updatedAt: "18 min ago",
    progress: 100,
  },
  {
    id: "doc-1099",
    name: "Vanguard 1099-DIV.pdf",
    type: "1099-DIV",
    form: "1099-DIV",
    client: "Olivia Martin",
    pages: 4,
    size: "2.1 MB",
    status: "processing",
    updatedAt: "Just now",
    progress: 36,
  },
  {
    id: "doc-k1",
    name: "Atlas Ventures K-1.pdf",
    type: "Schedule K-1",
    form: "Schedule K-1",
    client: "Olivia Martin",
    pages: 6,
    size: "3.4 MB",
    status: "ready",
    updatedAt: "Yesterday",
    progress: 100,
  },
];

export const reviewRecommendations: ReviewRecommendation[] = [
  {
    id: "rec-wages",
    field: "wages",
    label: "Wages, salaries, tips",
    confidence: 98,
    originalValue: "$124,500.00",
    suggestedValue: "$128,450.00",
    explanation: "The total should include wages reported by both employers.",
    evidence: {
      source: "Acme Corp W-2 · Box 1",
      excerpt: "Wages, tips, other compensation: $88,450.00",
      page: 1,
    },
    status: "pending",
  },
  {
    id: "rec-interest",
    field: "interest",
    label: "Taxable interest",
    confidence: 92,
    originalValue: "$1,240.00",
    suggestedValue: "$1,842.00",
    explanation: "A second 1099-INT amount appears to be missing from the reported total.",
    evidence: {
      source: "First National 1099-INT · Box 1",
      excerpt: "Interest income: $602.00",
      page: 1,
    },
    status: "pending",
  },
  {
    id: "rec-dividends",
    field: "dividends",
    label: "Qualified dividends",
    confidence: 74,
    originalValue: "$3,108.00",
    suggestedValue: "$2,860.00",
    explanation: "The imported total appears to include non-qualified distributions.",
    evidence: {
      source: "Vanguard 1099-DIV · Box 1b",
      excerpt: "Qualified dividends: $2,860.00",
      page: 2,
    },
    status: "pending",
  },
];
