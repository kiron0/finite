export type SimulationStatus =
  | "idle"
  | "ready"
  | "running"
  | "paused"
  | "accepted"
  | "rejected"
  | "invalid"
  | "cancelled"
  | "limit-exceeded"
export interface SimulationStep {
  index: number
  symbol: string | null
  inputPosition: number
  previousStates: string[]
  currentStates: string[]
  transitionIds: string[]
  epsilonTransitionIds: string[]
  readonly remainingInput: readonly string[]
  explanationKey: "initial" | "advanced" | "deadEnd"
}
export interface SimulationResult {
  status: SimulationStatus
  accepted: boolean | null
  steps: SimulationStep[]
  finalStates: string[]
  consumedSymbols: number
  executionTime: number
}
