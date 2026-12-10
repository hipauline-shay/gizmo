import * as vscode from 'vscode'
import { AnthropicProvider } from './providers/anthropic-provider'
import { OpenAIProvider, responsesEndpoints } from './providers/openai-provider'
import { createActiveProvider } from './providers/active-provider'
import { providerInfo } from './shared/ai-providers'
import { createSecretService } from './services/secret-service'
import { createPrivacyConsentService } from './services/privacy-consent-service'
import { createLogger } from './services/logger'
import { readSettings } from './services/settings-service'
import { createProjectMapService } from './services/project-map-service'
import { createReportStore } from './services/report-store'
import type { SavedItems } from './shared/fix-items'
import type { PanelState } from './shared/messages'
import { runScanProduct } from './commands/scan-product'
import { GizmoPanel } from './panel/gizmo-panel'
import type { MessageHandlers } from './panel/message-router'
import type { AppServices } from './app-services'
import {
  areaSuggestionsFor,
  findArea,
  guardScan,
  openEvidence,
  runAnalysis,
  runChooseFiles,
  runExplainAsProduct,
} from './commands/explain-selection'
import { runAnalyzeFlow } from './commands/analyze-flow'
import { runAskProduct } from './commands/ask-product'
import { runScanRecent } from './commands/scan-recent'
import { runAskAboutSelection } from './commands/ask-about-selection'
import { runExportBrief } from './commands/export-brief'
import { runExportTickets } from './commands/export-tickets'
import {
  promptForApiKey,
  refreshKeyState,
  runConfigureProvider,
} from './commands/configure-provider'
import { runOpenPanel } from './commands/open-panel'
import { runClearAnalysis } from './commands/clear-analysis'
import { runCompareSpec } from './commands/compare-spec'

export function activate(context: vscode.ExtensionContext): void {
  const logger = createLogger()
  const secretService = createSecretService(context.secrets)
  const mapService = createProjectMapService(context, logger)
  const reportStore = createReportStore(context.workspaceState)
  let savedItems: SavedItems = { itemState: {}, manualItems: [] }
  let hasTriedRestore = false

  const handlePanelStateChange = (state: PanelState): void => {
    if (services.current.areas.length === 0 || state.status !== 'ready') return
    reportStore.save({
      current: services.current,
      panel: {
        areas: state.areas,
        combined: state.combined,
        combinedCostUsd: state.combinedCostUsd,
        chat: state.chat,
        specComparison: state.specComparison,
      },
      items: savedItems,
    })
  }

  const clearReport = (): void => {
    runClearAnalysis(services)
    reportStore.clear()
  }

  const restoreSavedReport = (): void => {
    if (hasTriedRestore) return
    hasTriedRestore = true
    const panel = services.getPanel()
    const saved = reportStore.load()
    if (!saved || panel.getState().status !== 'empty') return
    services.current = saved.current
    if (saved.items) savedItems = saved.items
    panel.update({ ...saved.panel, status: 'ready', isAsking: false, isComparing: false })
    panel.restoreItems(savedItems)
  }

  let sessionCostUsd = 0
  const handleCost = (usd: number): void => {
    sessionCostUsd += usd
    GizmoPanel.instance?.update({ cost: { lastUsd: usd, totalUsd: sessionCostUsd } })
  }
  const services: AppServices = {
    extensionUri: context.extensionUri,
    secretService,
    consentService: createPrivacyConsentService(context.globalState),
    logger,
    provider: createActiveProvider({
      providers: {
        anthropic: new AnthropicProvider({
          getApiKey: () => secretService.getApiKey('anthropic'),
          getModel: () => readSettings().model,
          logger,
          onCost: handleCost,
        }),
        openai: new OpenAIProvider({
          getApiKey: () => secretService.getApiKey('openai'),
          getModel: () => readSettings().openaiModel,
          logger,
          onCost: handleCost,
        }),
        xai: new OpenAIProvider({
          getApiKey: () => secretService.getApiKey('xai'),
          getModel: () => readSettings().grokModel,
          logger,
          onCost: handleCost,
          endpoint: responsesEndpoints.xai,
        }),
      },
      getActive: () => readSettings().provider,
    }),
    mapService,
    getPanel: () =>
      GizmoPanel.getOrCreate({
        extensionUri: context.extensionUri,
        handlers: panelHandlers,
        onStateChange: handlePanelStateChange,
      }),
    current: { areas: [], specComparisons: {} },
    scan: { isBusy: false },
  }

  mapService.onStatusChange((mapStatus) => {
    GizmoPanel.instance?.update({ mapStatus, areaSuggestions: areaSuggestionsFor(services) })
  })

  const scan = (task: () => Promise<void>): void => void guardScan(services, task)

  const panelHandlers: MessageHandlers = {
    onReady: () => {
      const panel = services.getPanel()
      panel.update({
        mapStatus: mapService.status(),
        areaSuggestions: areaSuggestionsFor(services),
      })
      void refreshKeyState(services)
      restoreSavedReport()
    },
    onChooseFile: (target) => scan(() => runChooseFiles(services, target)),
    onRefresh: (areaId) => {
      const area = findArea(services, areaId)
      if (!area) return
      if (area.source === 'recent') return scan(() => runScanRecent(services, 'add', area.id))
      scan(() => runAnalysis(services, area.selectionPaths, area.flowQuestion, { areaId: area.id }))
    },
    onRetry: () => {
      const request = services.scan.lastRequest
      if (!request) return scan(() => runChooseFiles(services, 'new'))
      scan(() => runAnalysis(services, request.paths, request.flowQuestion, request))
    },
    onClear: clearReport,
    onExport: () => void runExportBrief(services),
    onExportTickets: () => void runExportTickets(services),
    onAsk: (question, label) => void runAskAboutSelection(services, question, label),
    onAskProduct: (question, target) => scan(() => runAskProduct(services, question, target)),
    onScanRecent: (target) => scan(() => runScanRecent(services, target)),
    onResetAddArea: () => services.getPanel().update({ addArea: undefined }),
    onRefreshMap: () => void mapService.refresh(),
    onScanProduct: () => scan(() => runScanProduct(services)),
    onCompareSpec: (spec, areaId) => void runCompareSpec(services, spec, areaId),
    onOpenEvidence: (evidence) => void openEvidence(services, evidence),
    onCopy: (text) => void vscode.env.clipboard.writeText(text),
    onAddApiKey: () => void promptForApiKey(services),
    onSaveItems: (items) => {
      savedItems = items
      if (services.current.areas.length > 0) handlePanelStateChange(services.getPanel().getState())
    },
    onOpenKeyPage: (provider) =>
      void vscode.env.openExternal(vscode.Uri.parse(providerInfo[provider].keyPageUrl)),
    onOpenEmail: (subject, body) => {
      const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      // Uri.parse decodes %26 back to "&", which cut the email off at the first "&".
      // openExternal accepts the raw string at runtime and keeps its encoding intact.
      void vscode.env.openExternal(mailto as unknown as vscode.Uri)
    },
  }

  context.subscriptions.push(
    logger,
    mapService,
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('gizmo.provider') && GizmoPanel.instance)
        void refreshKeyState(services)
    }),
    vscode.commands.registerCommand('gizmo.askProduct', () =>
      guardScan(services, () => runAskProduct(services)),
    ),
    vscode.commands.registerCommand(
      'gizmo.explainAsProduct',
      (uri?: vscode.Uri, uris?: vscode.Uri[]) =>
        guardScan(services, () => runExplainAsProduct(services, uri, uris)),
    ),
    vscode.commands.registerCommand('gizmo.addToReport', (uri?: vscode.Uri, uris?: vscode.Uri[]) =>
      guardScan(services, () =>
        runExplainAsProduct(services, uri, uris, services.current.areas.length > 0 ? 'add' : 'new'),
      ),
    ),
    vscode.commands.registerCommand('gizmo.analyzeFlow', (uri?: vscode.Uri, uris?: vscode.Uri[]) =>
      guardScan(services, () => runAnalyzeFlow(services, uri, uris)),
    ),
    vscode.commands.registerCommand('gizmo.refreshProjectMap', () => mapService.refresh()),
    vscode.commands.registerCommand('gizmo.scanProduct', () =>
      guardScan(services, () => runScanProduct(services)),
    ),
    vscode.commands.registerCommand('gizmo.openPanel', () => runOpenPanel(services)),
    vscode.commands.registerCommand('gizmo.askAboutSelection', () =>
      runAskAboutSelection(services),
    ),
    vscode.commands.registerCommand('gizmo.exportBrief', () => runExportBrief(services)),
    vscode.commands.registerCommand('gizmo.configureProvider', () =>
      runConfigureProvider(services),
    ),
    vscode.commands.registerCommand('gizmo.clearAnalysis', clearReport),
    vscode.commands.registerCommand('gizmo.compareSpec', () => runCompareSpec(services)),
    vscode.commands.registerCommand('gizmo.exportTickets', () => runExportTickets(services)),
  )
}

export function deactivate(): void {}
