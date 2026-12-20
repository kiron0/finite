"use client"

import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

const kept = new Map<string, unknown>()

export function keep(key: string, value: unknown) {
  kept.set(key, value)
}

function load<T>(key: string, initial: T | (() => T)): T {
  if (kept.has(key)) return kept.get(key) as T
  return initial instanceof Function ? initial() : initial
}

export function useKeptState<T>(
  key: string,
  initial: T | (() => T),
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState(() => ({
    key,
    value: load(key, initial),
  }))
  let current = state
  if (state.key !== key) {
    current = { key, value: load(key, initial) }
    setState(current)
  }
  useEffect(() => {
    kept.set(current.key, current.value)
  }, [current.key, current.value])
  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (action) =>
      setState((previous) => ({
        key: previous.key,
        value: action instanceof Function ? action(previous.value) : action,
      })),
    [],
  )
  return [current.value, setValue]
}
