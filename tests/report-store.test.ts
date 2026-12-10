import { describe, expect, it } from 'vitest'
import type * as vscode from 'vscode'
import { createReportStore, isSavedReport, type SavedReport } from '../src/services/report-store'

describe('report store', () => {
  it('saves, loads and clears the last report', async () => {
    const store = createReportStore(createMemento())
    const report = sampleReport()
    store.save(report)
    await flush()
    expect(store.load()).toEqual(report)
    store.clear()
    await flush()
    expect(store.load()).toBeUndefined()
  })

  it('ignores a saved value that is not a report', () => {
    expect(isSavedReport(undefined)).toBe(false)
    expect(isSavedReport('report')).toBe(false)
    expect(isSavedReport({ current: { areas: [] }, panel: { chat: [] } })).toBe(false)
    expect(isSavedReport({ current: { areas: [{}] }, panel: {} })).toBe(false)
    expect(isSavedReport(sampleReport())).toBe(true)
  })
})

function createMemento(): vscode.Memento {
  const values = new Map<string, unknown>()
  return {
    keys: () => [...values.keys()],
    get: <T>(key: string, fallback?: T) => (values.has(key) ? (values.get(key) as T) : fallback),
    update: (key: string, value: unknown) => {
      if (value === undefined) values.delete(key)
      else values.set(key, value)
      return Promise.resolve()
    },
  } as vscode.Memento
}

function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

function sampleReport(): SavedReport {
  return {
    current: {
      areas: [{ id: 'a' } as SavedReport['current']['areas'][number]],
      specComparisons: {},
    },
    panel: { chat: [{ role: 'user', text: 'What does this do?' }] },
    items: { itemState: { 'a:1': { status: 'done' } }, manualItems: [] },
  }
}
