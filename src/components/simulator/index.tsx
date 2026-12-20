"use client"

import { CommandMenu } from "@/components/common/command-menu"
import { Brand, Settings } from "@/components/common/header"
import { Legend } from "@/components/common/legend"
import { ShortcutsDialog } from "@/components/common/shortcuts-dialog"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Command as CommandIcon,
  Keyboard,
  LinkIcon,
  Loader,
  Menu,
  PanelLeft,
  PanelRight,
  Pause,
  Pencil,
  Play,
  Redo,
  RotateCcw,
  SkipForward,
  Undo,
} from "@/components/icons"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { examples } from "@/data/examples"
import { useAutoSave } from "@/hooks/use-auto-save"
import { useKeptState } from "@/hooks/use-kept-state"
import { useMachineName } from "@/hooks/use-machine-name"
import { simulate } from "@/lib/automata/engine/simulate"
import { decodeSnapshot } from "@/lib/automata/serializers/share"
import { validateInput, validateMachine } from "@/lib/automata/validation"
import { previewRepair } from "@/lib/automata/validation/repair"
import { cn } from "@/lib/utils"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { usePreferences } from "@/stores/preferences-store"
import type { Automaton } from "@/types/automata"
import { useTranslations } from "next-intl"
import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { Canvas, type CanvasProblems } from "./canvas"
import { RuntimeCanvas } from "./canvas/runtime"
import { useCommands } from "./commands"
import { Editor } from "./editor"
import { FormalDefinition } from "./editor/formal-definition"
import { TransitionTable } from "./editor/transition-table"
import { PanelSection, WorkspacePanel } from "./panel"
import { PracticeBanner } from "./practice-banner"
import { Analysis } from "./simulation/analysis"
import { Batch } from "./simulation/batch"
import { TraceSections, TraceTape } from "./simulation/trace-panel"
import { usePlayback } from "./simulation/use-playback"

const tabletQuery = "(min-width: 40rem)"
const desktopQuery =
  "(min-width: 75rem), (min-width: 64rem) and (pointer: fine)"

function getLayout() {
  if (window.matchMedia(desktopQuery).matches) return "desktop"
  return window.matchMedia(tabletQuery).matches ? "tablet" : "phone"
}

function subscribeToLayout(change: () => void) {
  const queries = [
    window.matchMedia(tabletQuery),
    window.matchMedia(desktopQuery),
  ]
  for (const query of queries) query.addEventListener("change", change)
  return () => {
    for (const query of queries) query.removeEventListener("change", change)
  }
}

const empty: string[] = []
const repairable = new Set([
  "TR004",
  "TR003",
  "TR006",
  "TR007",
  "TR009",
  "ST003",
  "ST009",
  "ST013",
])

function Divider() {
  return (
    <span
      aria-hidden="true"
      className="mx-1 hidden h-5 w-px shrink-0 bg-border sm:block"
    />
  )
}

export function Simulator({ type }: { type?: Automaton["type"] } = {}) {
  const t = useTranslations("simulator")
  const machineName = useMachineName()
  const diagnostic = useTranslations("validation")
  const id = useId()
  const editToggle = useRef<HTMLButtonElement>(null)
  const analysisToggle = useRef<HTMLButtonElement>(null)
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const [repair, setRepair] = useState<{
    source: Automaton
    result: Automaton
  } | null>(null)
  const input = useMachineStore((state) => state.input)
  const setInput = useMachineStore((state) => state.setInput)
  const revision = useMachineStore((state) => state.revision)
  const strict = useMachineStore((state) => state.strict)
  const setName = useMachineStore((state) => state.setName)
  const load = useMachineStore((state) => state.load)
  const undo = useMachineStore((state) => state.undo)
  const redo = useMachineStore((state) => state.redo)
  const canUndo = useMachineStore((state) => state.past.length > 0)
  const canRedo = useMachineStore((state) => state.future.length > 0)
  const layout = useSyncExternalStore(
    subscribeToLayout,
    getLayout,
    () => "tablet" as const,
  )
  const desktop = layout === "desktop"
  const phone = layout === "phone"
  const [mobilePanel, setMobilePanel] = useState<"edit" | "analysis" | null>(
    null,
  )
  const [view, setView] = useKeptState<boolean | null>("simulator.view", null)
  function setPath(next: boolean) {
    if (phone) setMobilePanel(null)
    setView(next)
  }
  // Keep the editor open when the first state is added to a blank project.
  const practicing = useEditorStore(
    (state) =>
      state.practiceId !== null && state.practiceMachine === machine.id,
  )
  if (view === null && (!machine.states.length || practicing)) setView(false)
  const path = view ?? true
  const editorPanel = path ? "pathEditor" : "machineEditor"
  const left = usePreferences((state) =>
    desktop ? state[editorPanel] : mobilePanel === "edit",
  )
  const right = usePreferences((state) =>
    desktop ? state.analysisOpen : mobilePanel === "analysis",
  )
  const setPanel = usePreferences((state) => state.setPanel)
  const header = useTranslations("header")
  function showAnalysis(open: boolean) {
    if (desktop) setPanel("analysisOpen", open)
    else setMobilePanel(open ? "analysis" : null)
  }
  const [tokenMode, setTokenMode] = useKeptState("simulator.tokens", false)
  const [tableOpen, setTableOpen] = useState(true)
  const [checksOpen, setChecksOpen] = useState(true)
  const mode = tokenMode ? "token" : "character"
  const report = useMemo(
    () => validateMachine(machine, { strict, tokenMode }),
    [machine, strict, tokenMode],
  )
  const result = useMemo(
    () => (report.isValid ? simulate(machine, input, { strict, mode }) : null),
    [machine, input, strict, mode, report.isValid],
  )
  const {
    position,
    playing,
    speed,
    setSpeed,
    seek: showStep,
    run,
    toggle,
    last,
  } = usePlayback(
    result,
    JSON.stringify([revision, mode, input, result?.steps.length]),
  )
  const step = result?.steps[position]
  const atEnd = position === last
  const active = step?.currentStates ?? empty
  const traversed = useMemo(
    () =>
      step ? [...step.transitionIds, ...step.epsilonTransitionIds] : empty,
    [step],
  )
  const labels = useMemo(
    () => new Map(machine.states.map((state) => [state.id, state.label])),
    [machine.states],
  )
  const issues = [...report.errors, ...report.warnings, ...report.information]
  const repairReady = repair?.source === machine ? repair.result : null
  const inputReport =
    result?.status === "invalid"
      ? validateInput(input, machine.alphabet, { mode })
      : null
  const blocker = report.errors[0]
  const verdict = !atEnd
    ? null
    : result?.status === "limit-exceeded"
      ? "limit-exceeded"
      : !step
        ? "invalid"
        : result?.accepted
          ? "accepted"
          : "rejected"
  const announcement =
    verdict === "invalid" && blocker
      ? diagnostic(blocker.messageKey, blocker.params ?? {})
      : verdict
        ? t(verdict)
        : step
          ? t(step.explanationKey)
          : t("invalid")
  const nameStates = (ids: string[]) =>
    ids.map((id) => labels.get(id) ?? id).join(", ") || "∅"
  const nextSymbol = step?.remainingInput[0]
  const playedSymbol = step?.symbol
  const commands = useCommands()
  // Select the route's example before autosave reads the active project.
  useEffect(() => {
    const store = useMachineStore.getState()
    if (!type || store.machine.type === type) return
    store.load(examples[type], null, type === "epsilon-nfa" ? "111" : "101")
  }, [type])
  const save = useAutoSave()
  const setPalette = useEditorStore((state) => state.setPaletteOpen)
  const setShortcuts = useEditorStore((state) => state.setShortcutsOpen)
  const [shared, setShared] = useState<Automaton | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const problems = useMemo<CanvasProblems>(() => {
    const states = new Map<string, string>()
    const transitions = new Map<string, string>()
    const muted = new Set<string>()
    for (const issue of [...report.errors, ...report.warnings]) {
      const message = diagnostic(issue.messageKey, issue.params ?? {})
      if (issue.code === "ST009") issue.stateIds?.forEach((id) => muted.add(id))
      if (["ST002", "ST003", "ST013"].includes(issue.code))
        issue.stateIds?.forEach((id) => states.set(id, message))
      if (
        ["TR003", "TR004", "TR005", "TR006", "TR007", "TR008"].includes(
          issue.code,
        )
      )
        issue.transitionIds?.forEach((id) => transitions.set(id, message))
      if (issue.code === "TR009" && issue.severity === "error")
        issue.stateIds?.forEach((id) => states.set(id, message))
    }
    return { states, transitions, muted }
  }, [report, diagnostic])
  const noticeTimer = useRef(0)
  function flash(message: string) {
    setNotice(message)
    window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2200)
  }
  useEffect(() => () => window.clearTimeout(noticeTimer.current), [])
  async function share() {
    const outcome = await commands.shareLink()
    flash(
      t(
        outcome === "copied"
          ? "shareCopied"
          : outcome === "too-large"
            ? "shareTooLarge"
            : "shareFailed",
      ),
    )
  }
  const sharedResult = useEffectEvent((machine: Automaton | null) => {
    if (machine) setShared(machine)
    else flash(t("shareInvalid"))
  })
  useEffect(() => {
    const hash = window.location.hash
    if (!hash.startsWith("#m=")) return
    history.replaceState(null, "", window.location.pathname)
    void decodeSnapshot(hash.slice(3)).then((machine) => sharedResult(machine))
  }, [])
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const mod = event.ctrlKey || event.metaKey
    const key = event.key.toLowerCase()
    const dialog =
      event.target instanceof HTMLElement &&
      event.target.closest("[role=dialog],[role=alertdialog],[role=menu]")
    if (mod && key === "k") {
      event.preventDefault()
      setPalette(true)
      return
    }
    if (mod && key === "s") {
      event.preventDefault()
      void save.saveNow().then((saved) => {
        if (saved) flash(t("savedNow"))
      })
      return
    }
    if (
      event.isComposing ||
      dialog ||
      (event.target instanceof HTMLElement &&
        event.target.closest(
          "input,textarea,select,[role=slider],[role=combobox],[role=listbox],[role=radio],[role=menuitem],[contenteditable]",
        ))
    )
      return
    const editing = !path && !useEditorStore.getState().locked
    const selected = useEditorStore.getState().selected
    if (mod && key === "z") {
      event.preventDefault()
      if (event.shiftKey) redo()
      else undo()
    } else if (mod && key === "y") {
      event.preventDefault()
      redo()
    } else if (mod && key === "c" && editing && selected.length) {
      event.preventDefault()
      commands.copy()
    } else if (mod && key === "x" && editing && selected.length) {
      event.preventDefault()
      commands.cut()
    } else if (mod && key === "v" && editing) {
      event.preventDefault()
      commands.paste()
    } else if (mod && key === "d" && editing) {
      event.preventDefault()
      commands.duplicate()
    } else if (mod && key === "a" && editing) {
      event.preventDefault()
      commands.selectAll()
    } else if (mod || event.altKey) {
      return
    } else if (event.key === "Escape") {
      commands.clearSelection()
    } else if (
      event.key === "?" ||
      (event.code === "Slash" && event.shiftKey)
    ) {
      event.preventDefault()
      setShortcuts(true)
    } else if (event.key === " ") {
      if (!last) return
      event.preventDefault()
      setPath(true)
      toggle()
    } else if (step && event.key === "ArrowLeft" && position > 0) {
      event.preventDefault()
      showStep(position - 1)
    } else if (step && event.key === "ArrowRight" && !atEnd) {
      event.preventDefault()
      showStep(position + 1)
    } else if (key === "r" && step) {
      showStep(0)
    } else if (key === "f") {
      commands.fit()
    } else if (!editing) {
      return
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault()
      commands.deleteSelection()
    } else if (key === "s") {
      event.preventDefault()
      commands.addState(undefined, true)
    } else if (key === "t") {
      event.preventDefault()
      if (!commands.startTransition({ x: 120, y: 80 })) flash(t("selectFirst"))
    } else if (key === "a") {
      commands.toggleAccepting()
    } else if (key === "i") {
      commands.setInitial()
    } else if (event.key === "Enter" && selected.length === 1) {
      event.preventDefault()
      commands.rename()
    }
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener("keydown", listener)
    return () => window.removeEventListener("keydown", listener)
  }, [])

  return (
    <main
      className="workspace flex h-dvh flex-col overflow-hidden"
      aria-label={t("title")}
    >
      <header className="relative grid shrink-0 grid-cols-[auto_1fr_auto] items-center gap-2 border-b bg-background px-3 pt-2 pb-3 min-[30rem]:flex min-[30rem]:py-2 min-[30rem]:max-sm:gap-x-1 min-[30rem]:max-sm:px-2 sm:h-14 sm:py-0">
        <div className="contents min-w-0 flex-1 items-center gap-2 min-[30rem]:flex sm:gap-1">
          <h1 className="sr-only">{t("title")}</h1>
          <Brand />
          <Divider />
          <Button
            size="sm"
            variant="ghost"
            className="col-start-3 row-start-2 max-lg:h-11 max-lg:rounded-lg max-lg:bg-primary max-lg:text-[13px] max-lg:font-semibold max-lg:text-primary-foreground max-lg:hover:bg-primary/90 max-lg:hover:text-primary-foreground max-lg:aria-expanded:bg-highlight max-lg:aria-expanded:text-accent max-[30rem]:min-w-20 lg:aria-expanded:bg-muted"
            ref={editToggle}
            aria-haspopup={phone ? "dialog" : undefined}
            aria-controls={`${id}-editor`}
            aria-expanded={left}
            title={t("left")}
            onClick={() =>
              desktop
                ? setPanel(editorPanel, !left)
                : setMobilePanel(left ? null : "edit")
            }
          >
            <PanelLeft className="max-lg:hidden" />
            <Pencil className="size-4 lg:hidden" />
            {t("edit")}
          </Button>
          <Input
            value={machineName(machine)}
            onChange={(event) => setName(event.target.value)}
            maxLength={1024}
            aria-label={t("projectName")}
            className="hidden h-8 max-w-56 min-w-0 flex-1 truncate border-transparent bg-transparent! px-2 font-medium shadow-none hover:border-input md:block"
          />
          <span
            role="status"
            className={cn(
              "hidden shrink-0 items-center gap-1 text-xs text-secondary md:inline-flex",
              (save.status === "failed" || save.status === "unavailable") &&
                "max-md:absolute max-md:top-full max-md:left-1/2 max-md:z-20 max-md:mt-1 max-md:inline-flex max-md:-translate-x-1/2 max-md:rounded-lg max-md:border max-md:bg-surface max-md:px-2 max-md:py-1 max-md:whitespace-nowrap",
            )}
          >
            {save.status === "saving" && (
              <Loader className="size-3.5 animate-spin" />
            )}
            {save.status === "saved" && <Check className="size-3.5" />}
            {(save.status === "failed" ||
              save.status === "conflict" ||
              save.status === "unavailable") && (
              <CircleAlert className="size-3.5 text-danger" />
            )}
            {save.status !== "idle" && t(`save-${save.status}`)}
          </span>
        </div>
        <ToggleGroup
          aria-label={t("traceView")}
          className="col-span-2 row-start-2"
          value={path ? "path" : "machine"}
          onValueChange={(value) => setPath(value === "path")}
        >
          <ToggleGroupItem value="machine">{t("machine")}</ToggleGroupItem>
          <ToggleGroupItem value="path">{t("path")}</ToggleGroupItem>
        </ToggleGroup>
        <div className="col-start-2 col-end-4 row-start-1 ms-auto flex items-center justify-end gap-1 lg:flex-1">
          <div className="hidden items-center gap-1 lg:flex">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("undo")}
              title={`${t("undo")} (Ctrl/⌘ Z)`}
              disabled={!canUndo}
              onClick={undo}
            >
              <Undo />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("redo")}
              title={`${t("redo")} (Shift Ctrl/⌘ Z)`}
              disabled={!canRedo}
              onClick={redo}
            >
              <Redo />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("share")}
              title={t("share")}
              onClick={() => void share()}
            >
              <LinkIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden sm:inline-flex"
              aria-label={t("palette")}
              title={`${t("palette")} (⌘K)`}
              onClick={() => setPalette(true)}
            >
              <CommandIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hidden sm:inline-flex"
              aria-label={t("shortcuts")}
              title={`${t("shortcuts")} (?)`}
              onClick={() => setShortcuts(true)}
            >
              <Keyboard />
            </Button>
            <Divider />
          </div>
          <Settings />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-10 lg:hidden"
                aria-label={header("menu")}
              >
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="[&_[role=menuitem]]:min-h-11"
            >
              <DropdownMenuItem disabled={!canUndo} onSelect={undo}>
                <Undo />
                {t("undo")}
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!canRedo} onSelect={redo}>
                <Redo />
                {t("redo")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void share()}>
                <LinkIcon />
                {t("share")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setPalette(true)}>
                <CommandIcon />
                {t("palette")}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setShortcuts(true)}>
                <Keyboard />
                {t("shortcuts")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="workspace-body min-h-0 flex-1">
        <WorkspacePanel
          id={`${id}-editor`}
          className="workspace-editor w-72 border-r"
          layout={layout}
          open={left}
          title={t("editMachine")}
          closeLabel={t("closeEditor")}
          triggerRef={editToggle}
          onClose={() => setMobilePanel(null)}
        >
          <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <Editor />
          </div>
        </WorkspacePanel>

        <section
          className="workspace-art flex min-h-0 min-w-0 flex-col"
          aria-label={t("diagram")}
        >
          <PracticeBanner />
          <div className="[container-type:size] relative min-h-0 flex-1 bg-surface">
            {path ? (
              step && result ? (
                <RuntimeCanvas
                  machine={machine}
                  result={result}
                  position={position}
                />
              ) : (
                <div className="grid h-full place-items-center p-6 text-center text-sm text-secondary">
                  {announcement}
                </div>
              )
            ) : (
              <Canvas
                key={machine.id}
                machine={machine}
                active={active}
                traversed={traversed}
                problems={problems}
                editable
              />
            )}
            <p className="workspace-hint pointer-events-none absolute bottom-14 left-3 max-w-64 rounded-md bg-surface/90 px-2 py-1 text-xs text-secondary backdrop-blur-sm max-md:hidden">
              {path ? t("pathHint") : t("editHint")}
            </p>
            <div className="workspace-hint workspace-legend pointer-events-none absolute right-3 bottom-3 rounded-md bg-surface/90 px-2 py-1.5 backdrop-blur-sm max-sm:hidden">
              <Legend />
            </div>
          </div>
        </section>
        <section
          className="workspace-controls min-w-0 overflow-y-auto overscroll-contain border-t bg-background px-3 pt-2 sm:px-4 sm:pt-3"
          aria-label={t("controls")}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setPath(true)
              run()
            }}
            className="mx-auto flex max-w-3xl flex-col gap-1 sm:gap-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <Label
                htmlFor={`${id}-input`}
                className="text-xs font-medium text-secondary"
              >
                {t("input")}
              </Label>
              <Label
                htmlFor={`${id}-tokens`}
                className="flex items-center gap-1.5 text-xs font-normal text-secondary"
              >
                <Checkbox
                  id={`${id}-tokens`}
                  checked={tokenMode}
                  onCheckedChange={(value) => {
                    setTokenMode(value === true)
                    setPath(true)
                  }}
                />
                {t("tokenMode")}
              </Label>
            </div>
            <div className="flex gap-1.5 sm:gap-2 max-sm:[&>button]:min-h-10 max-sm:[&>button]:min-w-10">
              <Input
                id={`${id}-input`}
                value={input}
                onChange={(event) => {
                  setInput(event.currentTarget.value)
                  setPath(true)
                }}
                maxLength={10000}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={inputReport?.errors[0] ? true : undefined}
                aria-describedby={`${id}-symbols`}
                className="h-10 min-w-0 flex-1 font-mono lg:h-9"
              />
              <Button
                type="button"
                size="icon"
                className="font-mono"
                aria-label={t("emptyInput")}
                title={t("emptyInput")}
                onClick={() => {
                  setInput("")
                  setPath(true)
                }}
              >
                ε
              </Button>
              <Button
                type="submit"
                variant="default"
                size="default"
                className="max-sm:gap-1.5 max-sm:text-[13px]"
                disabled={!step}
              >
                <Play />
                {t("run")}
              </Button>
            </div>
            <p
              id={`${id}-symbols`}
              className={cn(
                "max-h-10 overflow-y-auto text-xs break-words",
                inputReport?.errors[0] ? "text-danger" : "text-secondary",
              )}
            >
              {inputReport?.errors[0]
                ? diagnostic(
                    inputReport.errors[0].messageKey,
                    inputReport.errors[0].params ?? {},
                  )
                : t("symbols", {
                    symbols: machine.alphabet.join(", ") || "∅",
                  })}
            </p>
            <div className="workspace-playback flex flex-wrap items-center gap-1 max-sm:gap-0 max-sm:[&>button]:min-h-10 max-sm:[&>button]:min-w-10">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!step || position === 0}
                onClick={() => showStep(0)}
                aria-label={t("restart")}
                title={t("restart")}
              >
                <RotateCcw />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!step || position === 0}
                onClick={() => showStep(position - 1)}
                aria-label={t("previous")}
                title={`${t("previous")} (←)`}
              >
                <ChevronLeft />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                disabled={!last}
                onClick={() => {
                  setPath(true)
                  toggle()
                }}
                aria-label={playing && !atEnd ? t("pause") : t("play")}
                title={playing && !atEnd ? t("pause") : t("play")}
              >
                {playing && !atEnd ? <Pause /> : <Play />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!step || atEnd}
                onClick={() => showStep(position + 1)}
                aria-label={t("next")}
                title={`${t("next")} (→)`}
              >
                <ChevronRight />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!step || atEnd}
                aria-label={t("finish")}
                title={t("finish")}
                onClick={() => result && showStep(result.steps.length - 1)}
              >
                <SkipForward />
              </Button>
              <div className="workspace-timeline mx-2 flex min-w-24 flex-1 items-center gap-3 max-sm:order-last max-sm:mx-0 max-sm:mt-1 max-sm:basis-full">
                <Slider
                  min={0}
                  max={Math.max(1, last)}
                  value={[position]}
                  disabled={!last}
                  thumbLabel={t("trace", { position, total: last })}
                  onValueChange={([value]) => showStep(value)}
                />
                <span className="shrink-0 font-mono text-xs text-secondary tabular-nums">
                  {position}/{last}
                </span>
              </div>
              <Select
                value={String(speed)}
                onValueChange={(value) => setSpeed(Number(value))}
              >
                <SelectTrigger
                  size="sm"
                  aria-label={t("speed")}
                  title={t("speed")}
                  className="w-20 shrink-0 gap-1 px-1.5 font-mono text-xs max-sm:ms-auto max-[21rem]:w-[4.75rem]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0.25, 0.5, 1, 1.5, 2, 4].map((amount) => (
                    <SelectItem
                      value={String(amount)}
                      key={amount}
                      className="font-mono text-xs"
                    >
                      {amount}×
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </form>
          <div className="workspace-result mx-auto mt-1.5 flex max-w-3xl items-center justify-between gap-3 border-t pt-1.5 sm:mt-3 sm:pt-3">
            <div className="min-w-0 text-sm break-words text-secondary max-sm:text-[13px]/[18px]">
              <p
                role="status"
                className={cn(
                  "text-sm font-semibold max-sm:leading-[18px]",
                  verdict === "accepted"
                    ? "text-accent"
                    : verdict === "rejected" || verdict === "limit-exceeded"
                      ? "text-danger"
                      : "text-foreground",
                )}
              >
                {announcement}
              </p>
              {step && atEnd && result?.accepted != null && (
                <p>
                  {t(
                    result.accepted
                      ? "reasonAccepted"
                      : step.explanationKey === "deadEnd"
                        ? "reasonDeadEnd"
                        : "reasonRejected",
                  )}
                </p>
              )}
            </div>
            <Button
              size="sm"
              className="max-sm:h-10 max-sm:text-[13px]"
              ref={analysisToggle}
              aria-haspopup={phone ? "dialog" : undefined}
              aria-expanded={right}
              aria-controls={`${id}-analysis`}
              onClick={() => showAnalysis(!right)}
            >
              <PanelRight />
              {t("analysis")}
              {report.errors.length > 0 && (
                <CircleAlert className="text-danger" />
              )}
            </Button>
          </div>
        </section>

        <WorkspacePanel
          id={`${id}-analysis`}
          className="workspace-analysis w-80 border-l"
          layout={layout}
          open={right}
          title={phone ? t("analysis") : t("tools")}
          label={t("inspector")}
          closeLabel={t("closeAnalysis")}
          triggerRef={analysisToggle}
          onClose={() => showAnalysis(false)}
        >
          <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="flex flex-col gap-4 border-b p-4 empty:hidden">
              {step && (
                <div className="space-y-1 text-sm break-words text-secondary">
                  <p>{t("active", { states: nameStates(active) })}</p>
                  {playedSymbol != null && (
                    <p>
                      {t("read", {
                        symbol: playedSymbol,
                        from: nameStates(step.previousStates),
                      })}
                    </p>
                  )}
                  {!atEnd && nextSymbol !== undefined && (
                    <p>{t("readNext", { symbol: nextSymbol })}</p>
                  )}
                </div>
              )}
              {result && (
                <TraceTape
                  input={input}
                  tokenMode={tokenMode}
                  result={result}
                  position={position}
                  onSeek={showStep}
                />
              )}
            </div>
            {result && (
              <TraceSections
                machine={machine}
                input={input}
                tokenMode={tokenMode}
                result={result}
                position={position}
                onSeek={showStep}
              />
            )}
            <PanelSection
              title={t("table")}
              open={tableOpen}
              onOpenChange={setTableOpen}
            >
              <TransitionTable active={traversed} />
            </PanelSection>
            <Batch valid={report.isValid} tokenMode={tokenMode} />
            <PanelSection
              title={t("diagnostics", { count: issues.length })}
              open={checksOpen}
              onOpenChange={setChecksOpen}
              meta={
                report.errors.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-danger"
                  />
                )
              }
            >
              {issues.length ? (
                <ul className="max-h-72 space-y-2 overflow-auto text-sm">
                  {issues.slice(0, 80).map((issue) => (
                    <li
                      key={issue.id}
                      className="flex flex-col gap-1.5 rounded-lg border bg-surface p-2.5"
                    >
                      <div className="flex items-start gap-2">
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 font-mono text-xs leading-4",
                            issue.severity === "error"
                              ? "bg-danger/10 text-danger"
                              : "bg-muted text-secondary",
                          )}
                        >
                          {issue.code}
                        </span>
                        <span className="min-w-0 break-words">
                          {diagnostic(issue.messageKey, issue.params ?? {})}
                        </span>
                      </div>
                      {repairable.has(issue.code) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="self-start"
                          onClick={() => {
                            const fixed = previewRepair(machine, issue)
                            setRepair(
                              fixed ? { source: machine, result: fixed } : null,
                            )
                          }}
                        >
                          {t("previewFix")}
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-secondary">{t("noDiagnostics")}</p>
              )}
              {repairReady && (
                <div className="mt-3 rounded-lg border bg-surface p-3 text-sm">
                  <p>
                    {t("repairSummary", {
                      states: repairReady.states.length,
                      transitions: repairReady.transitions.length,
                    })}
                  </p>
                  <p className="mt-1 text-secondary">{t("repairReview")}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={() => {
                        edit(() => repairReady)
                        setRepair(null)
                      }}
                    >
                      {t("applyFix")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setRepair(null)}
                    >
                      {t("cancelFix")}
                    </Button>
                  </div>
                </div>
              )}
            </PanelSection>
            <PanelSection title={t("formal")}>
              <FormalDefinition />
            </PanelSection>
            <PanelSection title={t("properties")}>
              <Analysis machine={machine} />
            </PanelSection>
          </div>
        </WorkspacePanel>
      </div>
      {save.status === "conflict" && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-40 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center gap-3 rounded-lg border bg-surface px-4 py-3 text-sm shadow-lg"
        >
          <span>{t("conflict")}</span>
          <Button size="sm" variant="outline" onClick={save.takeTheirs}>
            {t("conflictTheirs")}
          </Button>
          <Button size="sm" variant="default" onClick={save.keepMine}>
            {t("conflictMine")}
          </Button>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-lg border bg-surface px-4 py-2 text-sm shadow-lg"
        >
          {notice}
        </div>
      )}
      <AlertDialog
        open={shared !== null}
        onOpenChange={(open) => !open && setShared(null)}
      >
        <AlertDialogContent>
          <AlertDialogTitle>{t("sharedTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("sharedDescription", {
              name: shared ? machineName(shared) : "",
              count: shared?.states.length ?? 0,
            })}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancelFix")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!shared) return
                load(shared, null)
                setShared(null)
              }}
            >
              {t("sharedOpen")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ShortcutsDialog />
      <CommandMenu onShare={() => void share()} />
    </main>
  )
}
