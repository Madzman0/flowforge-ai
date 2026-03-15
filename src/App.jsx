import { useEffect, useState } from 'react'
import AIAssistantPanel from './components/assistant/AIAssistantPanel'
import CreateWorkflowModal from './components/automations/CreateWorkflowModal'
import TestRunResultsModal from './components/automations/TestRunResultsModal'
import WorkflowTemplateGallery from './components/automations/WorkflowTemplateGallery'
import RunHistoryPanel from './components/history/RunHistoryPanel'
import ProductTour from './components/onboarding/ProductTour'
import CommandPalette from './components/ui/CommandPalette'
import { useDemo } from './context/DemoContext'
import ActivityPage from './pages/ActivityPage'
import AnalyticsPage from './pages/AnalyticsPage'
import AutomationsPage from './pages/AutomationsPage'
import BillingPage from './pages/BillingPage'
import Dashboard from './pages/Dashboard'
import IntegrationsPage from './pages/IntegrationsPage'
import Settings from './pages/Settings'

export default function App() {
  const {
    closeTestRunResults,
    pushToast,
    runWorkflowTest,
    testRunResultsWorkflowId,
    workflowDetails,
    workflows,
  } = useDemo()
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [isAssistantOpen, setIsAssistantOpen] = useState(false)
  const [commandIntent, setCommandIntent] = useState(null)
  const [isCreateWorkflowOpen, setIsCreateWorkflowOpen] = useState(false)
  const [selectedRunHistoryWorkflowId, setSelectedRunHistoryWorkflowId] = useState(null)
  const [createWorkflowLaunch, setCreateWorkflowLaunch] = useState({
    key: 0,
    initialTemplateId: undefined,
    initialMode: 'template',
  })

  const activeTestRunWorkflow = workflows.find((workflow) => workflow.id === testRunResultsWorkflowId) ?? null
  const activeTestRunDetails = activeTestRunWorkflow ? workflowDetails[activeTestRunWorkflow.id] ?? null : null
  const selectedRunHistoryWorkflow =
    workflows.find((workflow) => workflow.id === selectedRunHistoryWorkflowId) ?? null
  const selectedRunHistoryDetails = selectedRunHistoryWorkflow
    ? workflowDetails[selectedRunHistoryWorkflow.id] ?? null
    : null
  const isTemplateGalleryOpen = pathname === '/templates'

  useEffect(() => {
    function syncPathname() {
      setPathname(window.location.pathname)
    }

    window.addEventListener('popstate', syncPathname)
    window.addEventListener('flowforge:navigate', syncPathname)

    return () => {
      window.removeEventListener('popstate', syncPathname)
      window.removeEventListener('flowforge:navigate', syncPathname)
    }
  }, [])

  function navigateTo(path) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
      window.dispatchEvent(new Event('flowforge:navigate'))
    }
  }

  function openCreateWorkflow(options = {}) {
    setCreateWorkflowLaunch((current) => ({
      key: current.key + 1,
      initialTemplateId: options.initialTemplateId,
      initialMode: options.initialMode ?? 'template',
    }))
    setIsCreateWorkflowOpen(true)
  }

  function handleDashboardIntent(intent) {
    if (intent?.route && window.location.pathname !== intent.route) {
      navigateTo(intent.route)
    }

    if (intent?.type === 'createWorkflow') {
      openCreateWorkflow()
      return
    }

    setCommandIntent({
      id: `${intent.type}-${Date.now()}`,
      ...intent,
    })
  }

  function handleUseTemplate(template) {
    openCreateWorkflow({
      initialTemplateId: template.id,
      initialMode: 'template',
    })
    navigateTo('/automations')
  }

  function handlePreviewTemplate(template) {
    navigateTo('/automations')
    document.getElementById('dashboard-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    pushToast({
      tone: 'info',
      title: 'Template preview ready',
      description: `${template.title} is now the focus for the builder preview.`,
    })
  }

  let page = (
    <Dashboard
      onOpenAssistant={() => setIsAssistantOpen(true)}
      onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      onOpenCreateWorkflow={() => openCreateWorkflow()}
      onOpenRunHistory={setSelectedRunHistoryWorkflowId}
    />
  )

  if (
    pathname.startsWith('/automations') ||
    pathname.startsWith('/templates') ||
    pathname.startsWith('/agents') ||
    pathname.startsWith('/support')
  ) {
    page = (
      <AutomationsPage
        pathname={pathname}
        commandIntent={commandIntent}
        onCommandIntentHandled={() => setCommandIntent(null)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateWorkflow={() => openCreateWorkflow()}
        onOpenRunHistory={setSelectedRunHistoryWorkflowId}
      />
    )
  } else if (pathname.startsWith('/analytics')) {
    page = (
      <AnalyticsPage
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateWorkflow={() => openCreateWorkflow()}
      />
    )
  } else if (pathname.startsWith('/integrations') || pathname.startsWith('/workspace')) {
    page = (
      <IntegrationsPage
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateWorkflow={() => openCreateWorkflow()}
      />
    )
  } else if (pathname.startsWith('/activity') || pathname.startsWith('/compliance')) {
    page = (
      <ActivityPage
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateWorkflow={() => openCreateWorkflow()}
        onOpenRunHistory={setSelectedRunHistoryWorkflowId}
      />
    )
  } else if (pathname.startsWith('/billing')) {
    page = (
      <BillingPage
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateWorkflow={() => openCreateWorkflow()}
      />
    )
  } else if (pathname.startsWith('/settings')) {
    page = (
      <Settings
        pathname={pathname}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />
    )
  }

  return (
    <>
      {page}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onOpen={() => setIsCommandPaletteOpen(true)}
        pathname={pathname}
        onRequestDashboardIntent={handleDashboardIntent}
      />
      <CreateWorkflowModal
        key={`create-workflow-${createWorkflowLaunch.key}-${createWorkflowLaunch.initialTemplateId ?? 'default'}-${createWorkflowLaunch.initialMode}`}
        initialTemplateId={createWorkflowLaunch.initialTemplateId}
        initialMode={createWorkflowLaunch.initialMode}
        isOpen={isCreateWorkflowOpen}
        onClose={() => setIsCreateWorkflowOpen(false)}
      />
      <WorkflowTemplateGallery
        isOpen={isTemplateGalleryOpen}
        onClose={() => navigateTo('/automations')}
        onPreviewTemplate={handlePreviewTemplate}
        onUseTemplate={handleUseTemplate}
      />
      <RunHistoryPanel
        isOpen={selectedRunHistoryWorkflow !== null}
        workflow={selectedRunHistoryWorkflow}
        details={selectedRunHistoryDetails}
        onClose={() => setSelectedRunHistoryWorkflowId(null)}
      />
      <TestRunResultsModal
        isOpen={activeTestRunWorkflow !== null}
        workflow={activeTestRunWorkflow}
        details={activeTestRunDetails}
        onClose={closeTestRunResults}
        onRunTest={runWorkflowTest}
      />
      <AIAssistantPanel
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        pathname={pathname}
        onNavigate={navigateTo}
        onRequestDashboardIntent={handleDashboardIntent}
      />
      <ProductTour pathname={pathname} />
    </>
  )
}
