import { examples } from "@/data/examples"
import { afterAll, beforeEach, expect, test, vi } from "vitest"
import { endsInOne } from "../fixtures/machines"

function storage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  }
}
const session = storage()
const local = storage()
vi.stubGlobal("window", { sessionStorage: session, localStorage: local })
const { useMachineStore: store } = await import("@/stores/machine-store")
const { usePreferences: preferences } =
  await import("@/stores/preferences-store")
const { useEditorStore: editor } = await import("@/stores/editor-store")
const current = store.getState
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => {
  store.setState(store.getInitialState(), true)
  preferences.setState(preferences.getInitialState(), true)
  editor.setState(editor.getInitialState(), true)
  session.clear()
  local.clear()
})

async function restore(state: unknown) {
  session.setItem("finit-editor-v1", JSON.stringify({ state, version: 0 }))
  await store.persist.rehydrate()
}

test("restores just the active document and settings after reload", async () => {
  current().load(endsInOne, "saved-id")
  current().setInput("001")
  current().setStrict(false)
  current().move("q1", { x: 3, y: 4 })
  const saved = JSON.parse(session.getItem("finit-editor-v1")!).state
  expect(saved).toEqual({
    machine: current().machine,
    input: "001",
    strict: false,
    projectId: "saved-id",
  })
  store.setState(store.getInitialState(), true)
  await restore(saved)
  expect(current()).toMatchObject({
    ...saved,
    past: [],
    future: [],
    revision: 0,
    layoutRevision: 0,
  })
})

test.each([
  null,
  {},
  { type: "dfa" },
  { ...endsInOne, states: null },
  { ...endsInOne, unknown: true },
])(
  "invalid stored machine %# leaves the current session intact",
  async (machine) => {
    const before = current()
    await restore({ machine, input: "lost", strict: false, projectId: "bad" })
    expect(current()).toEqual(before)
  },
)

test("ignores malformed settings and never restores history or overwrites actions", async () => {
  await restore({
    machine: endsInOne,
    strict: 0,
    projectId: 23,
    input: [],
    revision: 50,
    past: [1],
    undo: "no",
  })
  expect(current()).toMatchObject({
    machine: endsInOne,
    strict: true,
    input: "101",
    projectId: null,
    revision: 0,
    past: [],
    undo: expect.any(Function),
  })
})

test.each([0, 9999, 10000, 10001])(
  "bounds a persisted input of length %i",
  async (size) => {
    await restore({ machine: endsInOne, input: "1".repeat(size) })
    expect(current().input).toBe("1".repeat(Math.min(size, 10000)))
  },
)

test("no-op edits and empty undo/redo preserve object identity", () => {
  const state = current()
  state.undo()
  state.redo()
  state.edit((machine) => machine)
  expect(current()).toBe(state)
})

test("caps history at the most recent 100 edits and discards the redo branch on a new edit", () => {
  const { edit, undo, redo, setType } = current()
  for (let i = 1; i <= 105; i++)
    edit((machine) => ({ ...machine, name: String(i) }))
  expect(current().past).toHaveLength(100)
  for (let i = 0; i <= 100; i++) undo()
  expect(current().machine.name).toBe("5")
  expect(current().future).toHaveLength(100)
  redo()
  expect(current().machine.name).toBe("6")
  setType("nfa")
  redo()
  expect(current()).toMatchObject({
    machine: { name: "6", type: "nfa" },
    future: [],
  })
})

test("layout edits track unsaved changes separately from semantic changes", () => {
  const { setName, move, moveMany, markSaved, undo, redo, setStrict } =
    current()
  setName("A")
  setName("AB")
  move("q0", { x: -1, y: 4 })
  markSaved()
  moveMany(
    new Map([
      ["q0", { x: 10, y: 50 }],
      ["q1", { x: 20, y: 60 }],
    ]),
  )
  expect(current()).toMatchObject({
    savedRevision: 3,
    layoutRevision: 4,
    revision: 0,
  })
  expect(current().past).toHaveLength(3)
  undo()
  expect(current().machine.states[0].position).toEqual({ x: -1, y: 4 })
  redo()
  expect(current().machine.states.map((s) => s.position)).toEqual([
    { x: 10, y: 50 },
    { x: 20, y: 60 },
  ])
  setStrict(false)
  expect(current()).toMatchObject({
    revision: 1,
    strict: false,
    layoutRevision: 6,
    savedRevision: 3,
  })
})

test("load distinguishes omitted, cleared and replaced project ids", () => {
  current().setProject("existing")
  current().load(endsInOne)
  expect(current().projectId).toBe("existing")
  current().load(examples.nfa, null)
  expect(current().projectId).toBeNull()
  current().load(examples.dfa, "next")
  expect(current().projectId).toBe("next")
})

test.each(["b", null])(
  "opening document %s isolates history and input",
  (id) => {
    current().load(endsInOne, "a", "011")
    current().setName("First")
    current().setType("nfa")
    current().undo()
    current().load(examples.nfa, id)
    current().undo()
    current().redo()
    expect(current()).toMatchObject({
      machine: examples.nfa,
      projectId: id,
      input: "",
      past: [],
      future: [],
    })
  },
)

test("an older save finishing keeps newer edits dirty across reloads", async () => {
  current().load(endsInOne, "a", "1", "old")
  current().setName("First")
  const revision = current().layoutRevision
  current().setName("Second")
  current().markSaved("new", revision)
  expect(current().savedRevision).toBeLessThan(current().layoutRevision)
  const saved = JSON.parse(session.getItem("finit-editor-v1")!).state
  store.setState(store.getInitialState(), true)
  await restore(saved)
  expect(current().projectVersion).toBe("new")
  expect(current().machine.name).toBe("Second")
  expect(current().savedRevision).toBeLessThan(current().layoutRevision)
})

test("selection changes are ordered and identical selections avoid redundant notifications", () => {
  const listener = vi.fn()
  const unsubscribe = editor.subscribe(listener)
  const { select } = editor.getState()
  select(["a", "b"])
  select(["a", "b"])
  select(["b", "a"])
  unsubscribe()
  expect(listener).toHaveBeenCalledTimes(2)
  expect(editor.getState().selected).toEqual(["b", "a"])
})

test("only practice identity survives the editor session", async () => {
  const state = editor.getState()
  const point = { x: 1, y: 2 }
  state.setView({ fit: vi.fn(), reset: vi.fn(), center: () => point })
  state.setSymbolTarget({ from: "q0", to: "q1", point })
  state.setMenu({ kind: "node", point, flow: point, id: "q0" })
  state.setEditing("q0")
  state.select(["q0"])
  state.setLocked(true)
  state.setClipboard(endsInOne)
  state.setShortcutsOpen(true)
  state.setPaletteOpen(true)
  state.setPractice("problem", "model")
  const raw = session.getItem("finit-practice-v1")!
  expect(JSON.parse(raw).state).toEqual({
    practiceId: "problem",
    practiceMachine: "model",
  })
  editor.setState(editor.getInitialState(), true)
  session.setItem("finit-practice-v1", raw)
  await editor.persist.rehydrate()
  expect(editor.getState()).toMatchObject({
    practiceId: "problem",
    practiceMachine: "model",
    selected: [],
    locked: false,
    clipboard: null,
  })
  state.setPractice("other")
  expect(editor.getState().practiceMachine).toBeNull()
  state.setPractice(null, "stale")
  expect(editor.getState()).toMatchObject({
    practiceId: null,
    practiceMachine: null,
  })
})

test("corrupt practice and preference records cannot replace actions or break progress", async () => {
  local.setItem(
    "finit-preferences-v1",
    JSON.stringify({
      version: 0,
      state: {
        grid: "yes",
        snap: true,
        speed: -2,
        progress: null,
        solve: "broken",
      },
    }),
  )
  session.setItem(
    "finit-practice-v1",
    JSON.stringify({ version: 0, state: { practiceId: {}, setLocked: null } }),
  )
  await preferences.persist.rehydrate()
  await editor.persist.rehydrate()
  expect(preferences.getState()).toMatchObject({
    grid: true,
    snap: true,
    speed: 1,
    progress: {},
    solve: expect.any(Function),
  })
  expect(editor.getState()).toMatchObject({
    practiceId: null,
    setLocked: expect.any(Function),
  })
})

test.each(["pathEditor", "machineEditor", "analysisOpen"] as const)(
  "changes only the %s panel",
  (panel) => {
    const before = preferences.getState()
    before.setPanel(panel, !before[panel])
    expect(preferences.getState()).toEqual({
      ...before,
      [panel]: !before[panel],
    })
  },
)

test("preferences survive reload and resetting solved problems preserves display options", async () => {
  const state = preferences.getState()
  state.solve("a")
  state.solve("b")
  state.solve("a")
  state.setGrid(false)
  state.setSnap(true)
  state.setMinimap(true)
  state.setSpeed(2)
  const raw = local.getItem("finit-preferences-v1")!
  preferences.setState(preferences.getInitialState(), true)
  local.setItem("finit-preferences-v1", raw)
  await preferences.persist.rehydrate()
  const display = { grid: false, snap: true, minimap: true, speed: 2 }
  expect(preferences.getState()).toMatchObject({
    ...display,
    progress: { a: true, b: true },
  })
  state.resetProgress()
  expect(preferences.getState()).toMatchObject({ ...display, progress: {} })
})
