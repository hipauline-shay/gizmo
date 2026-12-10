import { describe, expect, it } from 'vitest'
import { sampleReport } from '../src/sample/sample-report'
import { isSavedReport } from '../src/services/report-store'

describe('sample report', () => {
  it('has the shape of a saved report, with one area and no chat', () => {
    expect(isSavedReport(sampleReport)).toBe(true)
    expect(sampleReport.panel.areas).toHaveLength(1)
    expect(sampleReport.panel.chat).toEqual([])
  })

  it('names only the demo app, never a folder on someone’s computer', () => {
    const text = JSON.stringify(sampleReport)
    expect(text).not.toMatch(/\/Users\/|\/home\/|[A-Z]:\\\\/)
    expect(text).toContain('/brew-buddy/')
  })
})
