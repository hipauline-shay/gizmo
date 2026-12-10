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
import { sampleReport } from './sample/sample-report'

export function activate(context: vscode.ExtensionContext): void {
  const logger = createLogger()
  const secretService = createSecretService(context.secrets)
  const mapService = createProjectMapService(context, logger)
  const reportStore = createReportStore(context.workspaceState)
  let savedItems: SavedItems = noSavedItems
  let hasTriedRestore = false

  const handlePanelStateChange = (state: PanelState): void => {
    if (state.isSample || services.current.areas.length === 0 || state.status !== 'ready') return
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

  const showSample = (): void => {
    const panel = services.getPanel()
    if (services.current.areas.length > 0) return
    services.current = structuredClone(sampleReport.current)
    savedItems = noSavedItems
    panel.update({
      ...structuredClone(sampleReport.panel),
      status: 'ready',
      isSample: true,
      isAsking: false,
      isComparing: false,
    })
    panel.restoreItems(noSavedItems)
  }

  const closeSample = (): void => {
    if (GizmoPanel.instance?.getState().isSample !== true) return
    runClearAnalysis(services)
    savedItems = noSavedItems
    services.getPanel().restoreItems(noSavedItems)
  }

  // The sample is a made-up app, so anything that would read files or call the AI explains that instead.
  const unlessSample = (action: () => void): void => {
    const state = GizmoPanel.instance?.getState()
    if (state?.isSample !== true) return action()
    void explainSample(state.hasApiKey === true)
  }

  const explainSample = async (hasApiKey: boolean): Promise<void> => {
    if (hasApiKey) {
      const choice = await vscode.window.showInformationMessage(
        'This is a sample report on a made-up app. Close it to check your own project.',
        'Close sample',
      )
      if (choice) closeSample()
      return
    }
    const choice = await vscode.window.showInformationMessage(
      'This is a sample report on a made-up app. Add your own API key to check your project.',
      'Add my key',
    )
    if (choice) await promptForApiKey(services)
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
    onChooseFile: (target) => unlessSample(() => scan(() => runChooseFiles(services, target))),
    onRefresh: (areaId) => unlessSample(() => {
      const area = findArea(services, areaId)
      if (!area) return
      if (area.source === 'recent') return scan(() => runScanRecent(services, 'add', area.id))
      scan(() => runAnalysis(services, area.selectionPaths, area.flowQuestion, { areaId: area.id }))
    }),
    onRetry: () => unlessSample(() => {
      const request = services.scan.lastRequest
      if (!request) return scan(() => runChooseFiles(services, 'new'))
      scan(() => runAnalysis(services, request.paths, request.flowQuestion, request))
    }),
    onClear: clearReport,
    onExport: () => void runExportBrief(services),
    onExportTickets: () => void runExportTickets(services),
    onAsk: (question, label) =>
      unlessSample(() => void runAskAboutSelection(services, question, label)),
    onAskProduct: (question, target) =>
      unlessSample(() => scan(() => runAskProduct(services, question, target))),
    onScanRecent: (target) => unlessSample(() => scan(() => runScanRecent(services, target))),
    onResetAddArea: () => services.getPanel().update({ addArea: undefined }),
    onRefreshMap: () => void mapService.refresh(),
    onScanProduct: () => unlessSample(() => scan(() => runScanProduct(services))),
    onCompareSpec: (spec, areaId) =>
      unlessSample(() => void runCompareSpec(services, spec, areaId)),
    onOpenEvidence: (evidence) => unlessSample(() => void openEvidence(services, evidence)),
    onCopy: (text) => void vscode.env.clipboard.writeText(text),
    onAddApiKey: () => void promptForApiKey(services),
    onSaveItems: (items) => {
      savedItems = items
      if (services.current.areas.length > 0) handlePanelStateChange(services.getPanel().getState())
    },
    onShowSample: showSample,
    onCloseSample: closeSample,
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

const noSavedItems: SavedItems = { itemState: {}, manualItems: [] }
