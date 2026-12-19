export const validationCodes = [
  "ST001",
  "ST002",
  "ST003",
  "ST004",
  "ST005",
  "ST006",
  "ST007",
  "ST008",
  "ST009",
  "ST010",
  "ST011",
  "ST012",
  "ST013",
  "AL001",
  "AL002",
  "AL003",
  "AL004",
  "AL005",
  "AL006",
  "AL007",
  "AL008",
  "AL009",
  "TR001",
  "TR002",
  "TR003",
  "TR004",
  "TR005",
  "TR006",
  "TR007",
  "TR008",
  "TR009",
  "TR010",
  "TR011",
  "IN001",
  "IN002",
  "IN003",
  "IN004",
  "IN005",
  "IN006",
] as const
export type ValidationCode = (typeof validationCodes)[number]
export type ValidationSeverity = "error" | "warning" | "info" | "suggestion"
export interface ValidationIssue {
  id: string
  code: ValidationCode
  severity: ValidationSeverity
  messageKey: ValidationCode
  descriptionKey?: string
  suggestionKey?: string
  params?: Record<string, string | number>
  stateIds?: string[]
  transitionIds?: string[]
  symbols?: string[]
  field?: string
  inputIndex?: number
  fix?: { action: string; payload: Record<string, unknown> }
}
export interface ValidationResult {
  isValid: boolean
  errors: ValidationIssue[]
  warnings: ValidationIssue[]
  information: ValidationIssue[]
  suggestions: ValidationIssue[]
}
