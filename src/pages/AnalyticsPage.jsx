import DashboardFilters from '../components/dashboard/DashboardFilters'
import StatsCards from '../components/dashboard/StatsCards'
import PerformanceChart from '../components/charts/PerformanceChart'
import AppShell from '../components/layout/AppShell'
import { useDemo } from '../context/DemoContext'

export default function AnalyticsPage({ onOpenAssistant, onOpenCommandPalette, onOpenCreateWorkflow }) {
  const { analyticsRange, filteredWorkflows, filteredIntegrations } = useDemo()

  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      topbar={{
        badgeLabel: 'Analytics',
        title: 'Measure workflow throughput, quality, and efficiency',
        description:
          'Explore KPI changes, execution trends, and filter-driven analytics for the current workspace scope.',
        actionLabel: 'Create workflow',
        highlights: ['Live metrics', 'Scoped filters', 'Performance insights'],
        searchPlaceholder: 'Search metrics, filters, runs, or analytics views',
        onAction: onOpenCreateWorkflow,
      }}
    >
      <section className="ff-panel p-5 sm:p-6 lg:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Analytics scope
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              Understand how the current workspace is performing
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Use the shared filters to narrow the story by time range, workflow state, category, and app group.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Range
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">
                {analyticsRange === '30d' ? 'Last 30 days' : analyticsRange === 'realtime' ? 'Realtime' : 'Last 7 days'}
              </p>
            </div>
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Workflows
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{filteredWorkflows.length} in scope</p>
            </div>
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                App connections
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{filteredIntegrations.length} in scope</p>
            </div>
          </div>
        </div>
      </section>

      <DashboardFilters />
      <StatsCards />
      <PerformanceChart />
    </AppShell>
  )
}
