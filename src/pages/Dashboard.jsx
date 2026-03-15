import AppShell from '../components/layout/AppShell'
import DashboardHeroSection from '../components/dashboard/DashboardHeroSection'
import PlatformOverview from '../components/dashboard/PlatformOverview'
import UseCaseTemplatesSection from '../components/dashboard/UseCaseTemplatesSection'
import DashboardFilters from '../components/dashboard/DashboardFilters'
import StatsCards from '../components/dashboard/StatsCards'
import PerformanceChart from '../components/charts/PerformanceChart'
import IntegrationsSection from '../components/integrations/IntegrationsSection'
import AutomationBuilder from '../components/automations/AutomationBuilder'
import WorkflowList from '../components/automations/WorkflowList'
import RecentActivity from '../components/dashboard/RecentActivity'
import RunHistorySection from '../components/history/RunHistorySection'

export default function Dashboard({
  onOpenAssistant,
  onOpenCommandPalette,
  onOpenCreateWorkflow,
  onOpenRunHistory,
}) {
  function browseTemplates() {
    window.history.pushState({}, '', '/templates')
    window.dispatchEvent(new Event('flowforge:navigate'))
  }

  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      topbar={{
        badgeLabel: 'AI automation platform',
        title: 'Build AI automations, connect apps, and track automated work',
        description:
          'FlowForge AI helps teams design workflows, connect business systems, and monitor automated operations across support, revenue, finance, and internal work.',
        actionLabel: 'Create workflow',
        highlights: ['Build AI workflows', 'Connect business apps', 'Track live operations'],
        searchPlaceholder: 'Search workflows, integrations, runs, or activity',
        onAction: onOpenCreateWorkflow,
      }}
    >
      <DashboardHeroSection onCreateWorkflow={onOpenCreateWorkflow} onBrowseTemplates={browseTemplates} />

      <div id="dashboard-overview">
        <PlatformOverview />
      </div>

      <UseCaseTemplatesSection
        onBrowseTemplates={browseTemplates}
        onUseTemplate={(templateId) =>
          onOpenCreateWorkflow?.({
            initialTemplateId: templateId,
            initialMode: 'template',
          })
        }
      />

      <DashboardFilters />
      <StatsCards />

      <div id="dashboard-analytics" className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.95fr)] xl:gap-8">
        <div className="min-w-0 space-y-8">
          <PerformanceChart />
        </div>

        <div id="dashboard-integrations" className="min-w-0 space-y-8">
          <IntegrationsSection />
        </div>
      </div>

      <div id="dashboard-builder">
        <AutomationBuilder />
      </div>

      <div id="dashboard-workflows" className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.95fr)] xl:gap-8">
        <div className="min-w-0 space-y-8">
          <WorkflowList onOpenRunHistory={onOpenRunHistory} />
        </div>

        <div id="dashboard-activity" className="min-w-0 space-y-8">
          <RecentActivity />
        </div>
      </div>

      <div id="dashboard-run-history">
        <RunHistorySection onOpenWorkflowHistory={onOpenRunHistory} />
      </div>
    </AppShell>
  )
}
