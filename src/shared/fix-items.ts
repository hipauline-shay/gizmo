import type { Evidence } from '../analysis/schemas'

export type FixLevel = 1 | 2 | 3 | 4
export type FixStatus = 'open' | 'later' | 'done' | 'dismissed'
export type ItemSource = 'ai' | 'pm' | 'designer' | 'stakeholder'

export interface FixItem {
  id: string
  level: FixLevel
  kind: string
  text: string
  description?: string
  evidence: Evidence[]
  createdBy: ItemSource
  requestedFor?: ItemSource
}

export interface ItemStateMap {
  [id: string]: { status: FixStatus; reason?: string }
}

export interface ManualItem extends FixItem {
  areaId: string
}

// What the person did to the open items (checked off, dismissed, added), saved with the report.
export interface SavedItems {
  itemState: ItemStateMap
  manualItems: ManualItem[]
}
