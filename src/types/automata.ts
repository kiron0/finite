export type MachineType = "dfa" | "nfa" | "epsilon-nfa"
export type StateId = string
export type TransitionId = string
export type InputSymbol = string
export interface Position {
  x: number
  y: number
}
export interface AutomataState {
  id: StateId
  label: string
  position: Position
  isAccepting: boolean
}
export interface Transition {
  id: TransitionId
  from: StateId
  to: StateId
  symbol: InputSymbol | null
}
export interface Automaton {
  id: string
  name: string
  type: MachineType
  alphabet: InputSymbol[]
  states: AutomataState[]
  transitions: Transition[]
  initialStateId: StateId | null
}
export interface AutomatonProject {
  schemaVersion: 1
  machine: Automaton
  createdAt: string
  updatedAt: string
}
