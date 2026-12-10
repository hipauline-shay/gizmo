import type { ScanTarget, WebviewToExtensionMessage } from '../shared/messages'
import { isProviderId, type ProviderId } from '../shared/ai-providers'
import type { SavedItems } from '../shared/fix-items'
import type { Evidence } from '../analysis/schemas'

export interface MessageHandlers {
  onReady(): void
  onChooseFile(target: ScanTarget): void
  onRefresh(areaId?: string): void
  onClear(): void
  onExport(): void
  onExportTickets(): void
  onAsk(question: string, label?: string): void
  onAskProduct(question: string, target: ScanTarget): void
  onScanRecent(target: ScanTarget): void
  onResetAddArea(): void
  onRetry(): void
  onRefreshMap(): void
  onScanProduct(): void
  onCompareSpec(spec: string, areaId?: string): void
  onOpenEvidence(evidence: Evidence): void
  onCopy(text: string): void
  onOpenEmail(subject: string, body: string): void
  onAddApiKey(): void
  onOpenKeyPage(provider: ProviderId): void
  onSaveItems(items: SavedItems): void
  onShowSample(): void
  onCloseSample(): void
}

export function routeMessage(message: unknown, handlers: MessageHandlers): void {
  if (!isWebviewMessage(message)) return
  switch (message.type) {
    case 'ready':
      handlers.onReady()
      return
    case 'chooseFile':
      handlers.onChooseFile(message.target ?? 'new')
      return
    case 'refresh':
      handlers.onRefresh(message.areaId)
      return
    case 'clear':
      handlers.onClear()
      return
    case 'export':
      handlers.onExport()
      return
    case 'exportTickets':
      handlers.onExportTickets()
      return
    case 'ask':
      if (message.question.trim().length > 0) handlers.onAsk(message.question.trim(), message.label)
      return
    case 'askProduct':
      if (message.question.trim().length > 0)
        handlers.onAskProduct(message.question.trim(), message.target ?? 'new')
      return
    case 'scanRecent':
      handlers.onScanRecent(message.target ?? 'new')
      return
    case 'resetAddArea':
      handlers.onResetAddArea()
      return
    case 'retry':
      handlers.onRetry()
      return
    case 'refreshMap':
      handlers.onRefreshMap()
      return
    case 'scanProduct':
      handlers.onScanProduct()
      return
    case 'compareSpec':
      if (message.spec.trim().length > 0)
        handlers.onCompareSpec(message.spec.trim(), message.areaId)
      return
    case 'openEvidence':
      handlers.onOpenEvidence(message.evidence)
      return
    case 'copy':
      if (message.text.trim().length > 0) handlers.onCopy(message.text)
      return
    case 'openEmail':
      if (message.body.trim().length > 0) handlers.onOpenEmail(message.subject, message.body)
      return
    case 'addApiKey':
      handlers.onAddApiKey()
      return
    case 'openKeyPage':
      handlers.onOpenKeyPage(message.provider)
      return
    case 'saveItems':
      handlers.onSaveItems(message.items)
      return
    case 'showSample':
      handlers.onShowSample()
      return
    case 'closeSample':
      handlers.onCloseSample()
      return
  }
}

function isWebviewMessage(value: unknown): value is WebviewToExtensionMessage {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  if (typeof record.type !== 'string') return false
  if (record.type === 'ask')
    return (
      typeof record.question === 'string' &&
      (record.label === undefined || typeof record.label === 'string')
    )
  if (record.type === 'askProduct')
    return typeof record.question === 'string' && isOptionalTarget(record.target)
  if (record.type === 'compareSpec')
    return typeof record.spec === 'string' && isOptionalString(record.areaId)
  if (record.type === 'chooseFile' || record.type === 'scanRecent')
    return isOptionalTarget(record.target)
  if (record.type === 'refresh') return isOptionalString(record.areaId)
  if (record.type === 'openEvidence') return isEvidence(record.evidence)
  if (record.type === 'copy') return typeof record.text === 'string'
  if (record.type === 'openKeyPage') return isProviderId(record.provider)
  if (record.type === 'saveItems') return isSavedItems(record.items)
  if (record.type === 'openEmail')
    return typeof record.subject === 'string' && typeof record.body === 'string'
  return [
    'ready',
    'clear',
    'export',
    'exportTickets',
    'refreshMap',
    'resetAddArea',
    'retry',
    'scanProduct',
    'addApiKey',
    'showSample',
    'closeSample',
  ].includes(record.type)
}

function isOptionalTarget(value: unknown): boolean {
  return value === undefined || value === 'new' || value === 'add'
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string'
}

function isEvidence(value: unknown): value is Evidence {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.file === 'string' &&
    typeof record.startLine === 'number' &&
    typeof record.endLine === 'number'
  )
}

function isSavedItems(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false
  const { itemState, manualItems } = value as Record<string, unknown>
  return typeof itemState === 'object' && itemState !== null && Array.isArray(manualItems)
}
