import { runAlgorithm, type AlgorithmRequest } from "@/lib/automata/run"

self.onmessage = (
  event: MessageEvent<{ id: number; request: AlgorithmRequest }>,
) => {
  const { id, request } = event.data
  self.postMessage({ id, response: runAlgorithm(request) })
}
