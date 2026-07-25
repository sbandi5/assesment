export type ProcessingStatus = "queued" | "processing" | "completed" | "failed";
export type RecommendationCategory =
  "Accepted" | "Rejected" | "Needs Review" | "Missing Information";

export interface ProcessingStage {
  id: string;
  label: string;
  detail: string;
  durationMs: number;
}

export interface ProcessingRun {
  id: string;
  fileName: string;
  client: string;
  returnType: string;
  status: ProcessingStatus;
  progress: number;
  startedAt: string;
  completedAt?: string;
  duration: string;
  aiVersion: string;
  model: string;
  documents: number;
  extractedFields: number;
}

export interface Recommendation {
  id: string;
  title: string;
  category: RecommendationCategory;
  confidence: number;
  field: string;
  originalValue: string;
  suggestedValue: string;
  reasoning: string[];
  sourceDocument: string;
  evidence: string;
  businessRule: string;
  potentialImpact: string;
}

export const processingStages: ProcessingStage[] = [
  {
    id: "upload",
    label: "Uploading",
    detail: "Encrypted document transfer and integrity verification",
    durationMs: 420,
  },
  {
    id: "ocr",
    label: "OCR",
    detail: "Recognizing structured text, tables, and tax form geometry",
    durationMs: 780,
  },
  {
    id: "extraction",
    label: "Field Extraction",
    detail: "Mapping recognized values to Form W-2 and return fields",
    durationMs: 920,
  },
  {
    id: "cross-validation",
    label: "Cross Validation",
    detail: "Reconciling wage, withholding, and taxpayer identifiers",
    durationMs: 760,
  },
  {
    id: "tax-validation",
    label: "Tax Rule Validation",
    detail: "Evaluating filing-year thresholds and form-level constraints",
    durationMs: 880,
  },
  {
    id: "recommendations",
    label: "AI Recommendations",
    detail: "Prioritizing evidence-backed exceptions for human review",
    durationMs: 820,
  },
  {
    id: "ready",
    label: "Review Ready",
    detail: "Analysis package finalized with complete audit provenance",
    durationMs: 400,
  },
];

export const processingRuns: ProcessingRun[] = [
  {
    id: "proc-2026-0718-0042",
    fileName: "Bennett_2025_W2_Northwind.pdf",
    client: "Bennett Household",
    returnType: "2025 Individual · Form 1040",
    status: "completed",
    progress: 100,
    startedAt: "2026-07-24T09:42:18-06:00",
    completedAt: "2026-07-24T09:42:26-06:00",
    duration: "8.4 seconds",
    aiVersion: "Ledgerly Tax Intelligence 3.8.2",
    model: "Ledgerly Extract Pro · tax-us-2025.4",
    documents: 1,
    extractedFields: 37,
  },
  {
    id: "proc-2026-0718-0039",
    fileName: "Hartwell_Consolidated_1099.pdf",
    client: "Hartwell Design",
    returnType: "2025 Partnership · Form 1065",
    status: "completed",
    progress: 100,
    startedAt: "2026-07-24T08:16:04-06:00",
    completedAt: "2026-07-24T08:16:16-06:00",
    duration: "12.1 seconds",
    aiVersion: "Ledgerly Tax Intelligence 3.8.2",
    model: "Ledgerly Extract Pro · tax-us-2025.4",
    documents: 3,
    extractedFields: 84,
  },
];

export const recommendations: Recommendation[] = [
  {
    id: "rec-w2-wages-01",
    title: "Reconcile wage variance before import",
    category: "Needs Review",
    confidence: 94,
    field: "Form W-2, Box 1 · Wages, tips, other compensation",
    originalValue: "$128,450.00",
    suggestedValue: "$132,875.00",
    reasoning: [
      "The year-end payroll summary reports taxable federal wages of $132,875.00.",
      "The W-2 image contains a low-contrast leading digit in Box 1.",
      "Social Security wages and Medicare wages support the higher wage amount after pre-tax adjustments.",
    ],
    sourceDocument: "Bennett_2025_W2_Northwind.pdf · Page 1",
    evidence:
      "Year-end payroll summary: Federal taxable wages $132,875.00; pre-tax Section 125 deductions $4,425.00.",
    businessRule:
      "IRC §61 and Form W-2 instructions require total taxable wages to be reported consistently with employer payroll records.",
    potentialImpact: "Potential $4,425 increase to federal adjusted gross income.",
  },
  {
    id: "rec-withholding-02",
    title: "Accept federal withholding amount",
    category: "Accepted",
    confidence: 99,
    field: "Form W-2, Box 2 · Federal income tax withheld",
    originalValue: "$21,946.00",
    suggestedValue: "$21,946.00",
    reasoning: [
      "OCR and form-layout extraction independently returned the same value.",
      "The amount matches the year-end payroll withholding total.",
    ],
    sourceDocument: "Bennett_2025_W2_Northwind.pdf · Page 1",
    evidence: "Box 2 clearly reads 21,946.00 with no overlapping marks or scan artifacts.",
    businessRule:
      "Federal withholding claimed on Form 1040 must be supported by an information return issued to the taxpayer.",
    potentialImpact: "Supports a $21,946 federal payment credit on Form 1040.",
  },
  {
    id: "rec-state-id-03",
    title: "Employer state account number requires confirmation",
    category: "Missing Information",
    confidence: 68,
    field: "Form W-2, Box 15 · Employer state ID number",
    originalValue: "CO-84•••19",
    suggestedValue: "Confirmation required",
    reasoning: [
      "The final four characters are obscured by a document fold.",
      "No corroborating state wage statement was included in the upload set.",
    ],
    sourceDocument: "Bennett_2025_W2_Northwind.pdf · Page 1",
    evidence:
      "Visible account fragment: CO-84•••19. Image confidence falls below the 75% review threshold.",
    businessRule:
      "Colorado electronic filing validation requires the employer state account identifier when state wages are reported.",
    potentialImpact: "May prevent Colorado return e-file acceptance until confirmed.",
  },
  {
    id: "rec-ss-limit-04",
    title: "No Social Security wage adjustment needed",
    category: "Rejected",
    confidence: 97,
    field: "Form W-2, Box 3 · Social Security wages",
    originalValue: "$132,875.00",
    suggestedValue: "$132,875.00",
    reasoning: [
      "Reported Social Security wages are below the 2025 wage base.",
      "The proposed cap adjustment is not applicable to this employee.",
    ],
    sourceDocument: "Bennett_2025_W2_Northwind.pdf · Page 1",
    evidence: "Box 3 reports $132,875.00; no second employer W-2 is present in the document set.",
    businessRule:
      "The 2025 Social Security wage base applies per employer; employee excess is evaluated only across multiple employers.",
    potentialImpact: "Avoids an unsupported excess Social Security tax credit.",
  },
];

export const auditEvents = [
  {
    id: "audit-1",
    title: "Recommendation package generated",
    description: "4 material findings prioritized; 37 extracted fields retained",
    time: "09:42:26.714",
    complete: true,
  },
  {
    id: "audit-2",
    title: "Tax rules evaluated",
    description: "42 federal and Colorado validations executed",
    time: "09:42:24.981",
    complete: true,
  },
  {
    id: "audit-3",
    title: "Cross-document validation completed",
    description: "W-2 values reconciled against payroll summary",
    time: "09:42:23.462",
    complete: true,
  },
  {
    id: "audit-4",
    title: "Field extraction completed",
    description: "37 fields extracted; mean confidence 96.2%",
    time: "09:42:21.183",
    complete: true,
  },
  {
    id: "audit-5",
    title: "Document accepted",
    description: "SHA-256 integrity check recorded",
    time: "09:42:18.304",
    complete: true,
  },
];

export function getProcessingRun(id: string) {
  return processingRuns.find((run) => run.id === id);
}

export function getRecommendation(id: string) {
  return recommendations.find((recommendation) => recommendation.id === id);
}
