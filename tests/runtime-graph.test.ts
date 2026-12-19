import { examples } from "@/data/examples"
import { runtimeGraph } from "@/lib/automata/engine/runtime-graph"
import { simulate } from "@/lib/automata/engine/simulate"
import type { Automaton } from "@/types/automata"
import { describe, expect, it } from "vitest"

function draw(machine: Automaton, input: string, position?: number) {
  const { steps } = simulate(machine, input, { strict: false })
  return runtimeGraph(machine, steps, position ?? steps.length - 1)
}
describe("runtime diagram", () => {
  it("creates a new visit for every symbol, including repeated loops", () => {
    const { graph } = draw(examples.dfa, "111")
    expect(graph.states.map((s) => s.label)).toEqual(["q₀", "q₁", "q₁", "q₁"])
    expect(new Set(graph.states.map((s) => s.id)).size).toBe(4)
    expect(graph.transitions.map((e) => e.symbol)).toEqual(["1", "1", "1"])
    expect(draw(examples.dfa, "010").graph.states.map((s) => s.label)).toEqual([
      "q₀",
      "q₀",
      "q₁",
      "q₀",
    ])
  })
  it("seeks without drawing future or unused transitions", () => {
    expect(draw(examples.dfa, "101", 0).graph.transitions).toEqual([])
    const { graph, traversed } = draw(examples.dfa, "101", 2)
    expect(graph.transitions.map((e) => e.symbol)).toEqual(["1", "0"])
    expect(traversed).toEqual([graph.transitions[1].id])
  })
  it("keeps every NFA branch and initial epsilon closure", () => {
    const { graph, active } = draw(examples.nfa, "1")
    expect(active).toHaveLength(2)
    expect(graph.transitions.map((e) => e.symbol)).toEqual(["1", "1"])
    const epsilon = draw(examples["epsilon-nfa"], "")
    expect(epsilon.graph.transitions.map((e) => e.symbol)).toEqual([null])
    expect(epsilon.active).toHaveLength(2)
  })
  it("avoids phantom edges on dead ends and window boundaries", () => {
    const { graph, active } = draw({ ...examples.dfa, transitions: [] }, "1")
    expect(graph.transitions).toEqual([])
    expect(active).toEqual([])
    const { graph: window, start } = draw(examples.dfa, "101010101")
    expect(start).toBe(4)
    const ids = new Set(window.states.map((s) => s.id))
    expect(
      window.transitions.every((e) => ids.has(e.from) && ids.has(e.to)),
    ).toBe(true)
    expect(window.initialStateId).toBeNull()
  })
  it("can expand the path without losing repeated visits", () => {
    const { steps } = simulate(examples.dfa, "101010101")
    const { graph, start } = runtimeGraph(examples.dfa, steps, 9, true, true)
    expect(start).toBe(0)
    expect(graph.states).toHaveLength(10)
    expect(graph.transitions).toHaveLength(9)
  })
})
