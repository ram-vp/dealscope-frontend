// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { decodeUniverse, encodeUniverse } from "../universe-payload"

// A failed /data/universe or /data/company/<shard> load must end in an error
// state the UI can retry from, never a hang or a cached failure.
// e2e/site.spec.ts checks the visible Retry buttons; this checks the loaders.

const fetchMock = vi.fn()

beforeEach(() => {
  vi.resetModules()
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const notJson = () => new Response("<html>gateway timeout</html>", { status: 200 })
const universe = () => Response.json(encodeUniverse([], []))

async function universeModule() {
  const mod = await import("../use-universe")
  const { result } = renderHook(() => mod.useUniverse())
  return { ...mod, result }
}

test("universe: HTTP error -> error state, then retry succeeds", async () => {
  const { loadUniverse, result } = await universeModule()
  fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }))
  await act(() => loadUniverse())
  expect(result.current.status).toBe("error")

  fetchMock.mockResolvedValueOnce(universe())
  await act(() => loadUniverse())
  expect(result.current.status).toBe("ready")
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

test("universe: a 200 that is not JSON is an error, not a crash", async () => {
  const { loadUniverse, result } = await universeModule()
  fetchMock.mockResolvedValueOnce(notJson())
  await act(() => loadUniverse())
  expect(result.current.status).toBe("error")
})

test("universe: network failure is an error", async () => {
  const { loadUniverse, result } = await universeModule()
  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await act(() => loadUniverse())
  expect(result.current.status).toBe("error")
})

test("universe: loaded once, never refetched", async () => {
  const { loadUniverse } = await universeModule()
  fetchMock.mockResolvedValue(universe())
  await act(() => loadUniverse())
  await act(() => loadUniverse())
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test("an empty payload decodes to empty lists", () => {
  expect(decodeUniverse(encodeUniverse([], []))).toEqual({ companies: [], deals: [] })
})

test("company shard: failure is not cached, retry refetches", async () => {
  const { useCompanyDetails } = await import("../company-details")
  fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }))
  const { result } = renderHook(() => useCompanyDetails("TCS"))
  await waitFor(() => expect(result.current.status).toBe("error"))
  expect(result.current.news).toEqual({ filings: [], bseNotices: [], news: [] })

  fetchMock.mockResolvedValueOnce(
    Response.json({ TCS: { narrative: { about: "IT services" }, news: { filings: [], bseNotices: [], news: [] } } }),
  )
  act(() => result.current.retry())
  await waitFor(() => expect(result.current.status).toBe("ready"))
  expect(result.current.narrative.about).toBe("IT services")
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

test("company shard: a 200 that is not JSON is an error", async () => {
  const { useCompanyDetails } = await import("../company-details")
  fetchMock.mockResolvedValueOnce(notJson())
  const { result } = renderHook(() => useCompanyDetails("INFY"))
  await waitFor(() => expect(result.current.status).toBe("error"))
})

test("company shard: a ticker missing from its shard shows empty details, not an error", async () => {
  const { useCompanyDetails } = await import("../company-details")
  fetchMock.mockResolvedValueOnce(Response.json({}))
  const { result } = renderHook(() => useCompanyDetails("NEWCO"))
  await waitFor(() => expect(result.current.status).toBe("ready"))
  expect(result.current.narrative.about).toBeNull()
})
