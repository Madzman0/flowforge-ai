import RecentActivity from '../components/dashboard/RecentActivity'
import RunHistorySection from '../components/history/RunHistorySection'
import AppShell from '../components/layout/AppShell'

export default function ActivityPage({ onOpenAssistant, onOpenCommandPalette, onOpenCreateWorkflow, onOpenRunHistory }) {
  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      topbar={{
        badgeLabel: 'Activity',
        title: 'Follow workflow events, sync issues, and recent results',
        description:
          'Review what the workspace has been doing recently, who triggered the latest changes, and how executions are trending over time.',
        actionLabel: 'Create workflow',
        highlights: ['Team activity', 'Run history', 'Operational events'],
        searchPlaceholder: 'Search activity, events, run history, or team actions',
        onAction: onOpenCreateWorkflow,
      }}
    >
      <section className="ff-panel p-5 sm:p-6 lg:p-7">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Operational timeline
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              A clearer view into who changed what and when
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Recent activity and run history now sit on the same page so users can move from high-level events to execution detail without bouncing between sections.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Events
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">Team and workflow activity</p>
            </div>
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Run review
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">Execution summaries and failure reasons</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] xl:gap-8">
        <div className="min-w-0">
          <RecentActivity />
        </div>
        <div className="min-w-0">
          <RunHistorySection onOpenWorkflowHistory={onOpenRunHistory} />
        </div>
      </div>
    </AppShell>
  )
}
