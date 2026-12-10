import type * as vscode from 'vscode'
import type { CurrentReport } from '../app-services'
import type { PanelState } from '../shared/messages'
import type { SavedItems } from '../shared/fix-items'

// Bump when the saved shape changes; an older saved report is then ignored, not misread.
const reportStateKey = 'gizmo.savedReport.v1'

export type SavedPanel = Pick<
  PanelState,
  'areas' | 'combined' | 'combinedCostUsd' | 'chat' | 'specComparison'
>

export interface SavedReport {
  current: CurrentReport
  panel: SavedPanel
  items?: SavedItems
}

export interface ReportStore {
  load(): SavedReport | undefined
  save(report: SavedReport): void
  clear(): void
}

// The last finished report for this project, kept in the editor's local storage on this computer,
// so closing the editor doesn't throw away a paid scan.
export function createReportStore(workspaceState: vscode.Memento): ReportStore {
  return {
    load() {
      const saved = workspaceState.get<unknown>(reportStateKey)
      return isSavedReport(saved) ? saved : undefined
    },
    save(report) {
      void workspaceState.update(reportStateKey, report)
    },
    clear() {
      void workspaceState.update(reportStateKey, undefined)
    },
  }
}

export function isSavedReport(value: unknown): value is SavedReport {
  if (typeof value !== 'object' || value === null) return false
  const { current, panel } = value as Record<string, unknown>
  if (typeof current !== 'object' || current === null) return false
  if (typeof panel !== 'object' || panel === null) return false
  const { areas } = current as Record<string, unknown>
  const { chat } = panel as Record<string, unknown>
  return Array.isArray(areas) && areas.length > 0 && Array.isArray(chat)
}
