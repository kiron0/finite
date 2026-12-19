import { beforeEach, expect, test } from "vitest"
import { useMachineStore } from "../../src/stores/machine-store"

const storage = new Map<string, string>()
globalThis.sessionStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => void storage.set(key, value),
  removeItem: (key) => void storage.delete(key),
  clear: () => storage.clear(),
  key: () => null,
  length: 0,
} as Storage

beforeEach(() => {
  useMachineStore.setState({ past: [], future: [], group: null })
})

function rename(label: string) {
  const { edit, machine } = useMachineStore.getState()
  const id = machine.states[0].id
  edit(
    (previous) => ({
      ...previous,
      states: previous.states.map((state) =>
        state.id === id ? { ...state, label } : state,
      ),
    }),
    true,
    `rename:${id}`,
  )
}

test("typing a state name creates one undo step", () => {
  const original = useMachineStore.getState().machine.states[0].label
  rename("a")
  rename("ab")
  rename("abc")
  expect(useMachineStore.getState().past).toHaveLength(1)
  useMachineStore.getState().undo()
  expect(useMachineStore.getState().machine.states[0].label).toBe(original)
})

test("an ungrouped edit after a rename starts a new undo step", () => {
  rename("x")
  useMachineStore.getState().setType("nfa")
  rename("xy")
  expect(useMachineStore.getState().past).toHaveLength(3)
})

test("undo and redo restore the input when switching examples", () => {
  const store = useMachineStore.getState()
  store.loadExample("dfa")
  store.setInput("001")
  store.loadExample("epsilon-nfa")
  expect(useMachineStore.getState().input).toBe("111")
  store.undo()
  expect(useMachineStore.getState().input).toBe("001")
  store.redo()
  expect(useMachineStore.getState().input).toBe("111")
  store.setName("Ones")
  store.setInput("1")
  store.undo()
  expect(useMachineStore.getState().input).toBe("1")
})
