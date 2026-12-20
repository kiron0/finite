"use client"

import { Reveal } from "@/components/common/reveal"
import {
  ChevronDown,
  Copy,
  Download,
  FolderOpen,
  Plus,
  Star,
  Trash,
} from "@/components/icons"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { examples } from "@/data/examples"
import { useMachineName } from "@/hooks/use-machine-name"
import { useRouter } from "@/i18n/navigation"
import { blankMachine } from "@/lib/automata/edit"
import {
  createProject,
  deleteAllProjects,
  deleteProject,
  duplicateProject,
  listProjects,
  updateProject,
  type ProjectRecord,
} from "@/lib/db"
import { cn } from "@/lib/utils"
import { useMachineStore } from "@/stores/machine-store"
import { downloadText } from "@/utils/download"
import { useFormatter, useNow, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

export function Projects() {
  const t = useTranslations("projects")
  const machineName = useMachineName()
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })
  const router = useRouter()
  const load = useMachineStore((state) => state.load)
  const currentId = useMachineStore((state) => state.projectId)
  const [records, setRecords] = useState<ProjectRecord[] | null>(null)
  const [error, setError] = useState(false)
  const manage = useRef<HTMLButtonElement>(null)
  const [confirmAll, setConfirmAll] = useState(false)
  const [query, setQuery] = useState("")
  const [renaming, setRenaming] = useState<string | null>(null)
  async function refresh() {
    try {
      setRecords(await listProjects())
      setError(false)
    } catch {
      setError(true)
      setRecords([])
    }
  }
  useEffect(() => {
    let alive = true
    listProjects()
      .then((list) => {
        if (alive) setRecords(list)
      })
      .catch(() => {
        if (!alive) return
        setError(true)
        setRecords([])
      })
    return () => {
      alive = false
    }
  }, [])
  async function run(action: () => Promise<unknown>) {
    try {
      await action()
      await refresh()
    } catch {
      setError(true)
    }
  }
  function closeDeleted(id?: string) {
    const store = useMachineStore.getState()
    if (store.projectId && (!id || id === store.projectId))
      store.load(examples.dfa, null, "101")
  }
  function open(record: ProjectRecord) {
    load(record.machine, record.id, "", record.updatedAt)
    router.push("/simulator")
  }
  const shown = (records ?? [])
    .map((record) => ({ ...record, name: machineName(record.machine) }))
    .filter((record) =>
      record.name.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => Number(b.favorite) - Number(a.favorite))
  return (
    <div className="space-y-6">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger/5 p-3 text-sm text-danger"
        >
          {t("storageError")}
        </p>
      )}
      <Reveal className="flex flex-wrap items-center gap-2">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("search")}
          aria-label={t("search")}
          className="h-9 max-w-xs"
        />
        <div className="flex flex-wrap gap-2 sm:ms-auto max-sm:[&>button]:min-h-11">
          <Button
            size="sm"
            variant="default"
            onClick={() =>
              void run(async () => {
                const record = await createProject(
                  blankMachine(),
                  t("untitled"),
                )
                open(record)
              })
            }
          >
            <Plus />
            {t("new")}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button ref={manage} size="sm" disabled={!records?.length}>
                {t("manage")}
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() =>
                  downloadText(
                    JSON.stringify(
                      {
                        schemaVersion: 1,
                        exportedAt: new Date().toISOString(),
                        projects: records,
                      },
                      null,
                      2,
                    ),
                    "finite-backup.json",
                    "application/json",
                  )
                }
              >
                <Download />
                {t("backup")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="min-h-11"
                destructive
                onSelect={() => setConfirmAll(true)}
              >
                <Trash />
                {t("deleteAll")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialog open={confirmAll} onOpenChange={setConfirmAll}>
            <AlertDialogContent
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                manage.current?.focus()
              }}
            >
              <AlertDialogTitle>{t("deleteAllTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("deleteAllDescription", { count: records?.length ?? 0 })}
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  destructive
                  onClick={() =>
                    void run(async () => {
                      await deleteAllProjects()
                      closeDeleted()
                    })
                  }
                >
                  {t("deleteAll")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Reveal>
      {records === null ? (
        <p className="text-sm text-secondary">{t("loading")}</p>
      ) : shown.length === 0 ? (
        <Reveal className="rounded-xl border border-dashed p-10 text-center text-sm text-secondary">
          {records.length ? t("noMatch") : t("empty")}
        </Reveal>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((record) => (
            <Reveal
              as="li"
              key={record.id}
              className={cn(
                "flex flex-col gap-3 rounded-xl border bg-surface p-4",
                record.id === currentId && "border-accent",
              )}
            >
              <div className="flex items-start gap-2">
                {renaming === record.id ? (
                  <form
                    className="min-w-0 flex-1"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.preventDefault()
                        setRenaming(null)
                      }
                    }}
                    onSubmit={(event) => {
                      event.preventDefault()
                      const name = String(
                        new FormData(event.currentTarget).get("name") ?? "",
                      ).trim()
                      setRenaming(null)
                      if (name && name !== record.name)
                        void run(async () => {
                          const updated = await updateProject(record.id, {
                            name,
                          })
                          const store = useMachineStore.getState()
                          if (updated && store.projectId === record.id) {
                            if (store.savedRevision === store.layoutRevision) {
                              store.load(
                                updated.machine,
                                updated.id,
                                store.input,
                                updated.updatedAt,
                              )
                            } else {
                              store.setName(updated.name)
                            }
                          }
                        })
                    }}
                  >
                    <Input
                      name="name"
                      maxLength={1024}
                      autoFocus
                      defaultValue={record.name}
                      aria-label={t("rename")}
                      onBlur={(event) =>
                        event.currentTarget.form?.requestSubmit()
                      }
                      className="h-8"
                    />
                  </form>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-ms-2 min-w-0 flex-1 justify-start truncate px-2 text-left text-base"
                    onClick={() => setRenaming(record.id)}
                    title={t("rename")}
                  >
                    <span className="truncate">{record.name}</span>
                  </Button>
                )}
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-pressed={record.favorite}
                  aria-label={t(record.favorite ? "unfavorite" : "favorite")}
                  title={t(record.favorite ? "unfavorite" : "favorite")}
                  onClick={() =>
                    void run(() =>
                      updateProject(record.id, { favorite: !record.favorite }),
                    )
                  }
                >
                  <Star
                    className={cn(
                      record.favorite && "fill-amber-400 text-amber-500",
                    )}
                  />
                </Button>
              </div>
              <p className="text-xs text-secondary">
                {t("summary", {
                  type:
                    record.machine.type === "epsilon-nfa"
                      ? "ε-NFA"
                      : record.machine.type.toUpperCase(),
                  states: record.machine.states.length,
                  transitions: record.machine.transitions.length,
                })}
                {" · "}
                {t("updated", {
                  time: format.relativeTime(new Date(record.updatedAt), now),
                })}
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5">
                <Button size="sm" onClick={() => open(record)}>
                  <FolderOpen />
                  {t("open")}
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    void run(() => duplicateProject(record.id, t("copySuffix")))
                  }
                >
                  <Copy />
                  {t("duplicate")}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="ms-auto text-danger"
                      aria-label={t("delete")}
                      title={t("delete")}
                    >
                      <Trash />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogTitle className="[overflow-wrap:anywhere]">
                      {t("deleteTitle", { name: record.name })}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("deleteDescription")}
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                      <AlertDialogAction
                        destructive
                        onClick={() =>
                          void run(async () => {
                            await deleteProject(record.id)
                            closeDeleted(record.id)
                          })
                        }
                      >
                        {t("delete")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </Reveal>
          ))}
        </ul>
      )}
      <p className="text-xs text-secondary">{t("privacy")}</p>
    </div>
  )
}
