import { useEffect, useState } from 'react'
import AutomationBuilder from '../components/automations/AutomationBuilder'
import WorkflowList from '../components/automations/WorkflowList'
import RunHistorySection from '../components/history/RunHistorySection'
import AppShell from '../components/layout/AppShell'

export default function AutomationsPage({
  pathname = '/automations',
  commandIntent = null,
  onCommandIntentHandled,
  onOpenAssistant,
  onOpenCommandPalette,
  onOpenCreateWorkflow,
  onOpenRunHistory,
}) {
  const [workflowSelectionRequest, setWorkflowSelectionRequest] = useState(null)

  useEffect(() => {
    if (!commandIntent) {
      return
    }

    const frameId = window.requestAnimationFrame(() => {
      if (commandIntent.type === 'openWorkflow' && commandIntent.workflowId) {
        setWorkflowSelectionRequest({
          token: commandIntent.id,
          workflowId: commandIntent.workflowId,
        })
      }

      onCommandIntentHandled?.()
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [commandIntent, onCommandIntentHandled])

  const isTemplateRoute = pathname === '/templates'

  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      topbar={{
        badgeLabel: isTemplateRoute ? 'Template library' : 'Automation workspace',
        title: isTemplateRoute
          ? 'Start faster with reusable automation patterns'
          : 'Design, test, and review AI workflows',
        description: isTemplateRoute
          ? 'Browse reusable automation patterns, then move directly into the workflow builder or create flow.'
          : 'Build automation logic, inspect workflow health, and run safe demo executions before publishing.',
        actionLabel: isTemplateRoute ? 'Create workflow' : 'Create workflow',
        highlights: isTemplateRoute
          ? ['Reusable patterns', 'Template preview', 'Builder handoff']
          : ['Workflow builder', 'Run tests', 'Operational controls'],
        searchPlaceholder: 'Search workflows, templates, runs, or owners',
        onAction: onOpenCreateWorkflow,
      }}
    >
      <section className="ff-panel p-5 sm:p-6 lg:p-7">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Automation workspace
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              Build and operate AI workflows with clear production intent
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              This workspace keeps the builder, workflow list, and execution history together so teams can move from design to test and review without losing context.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ['Builder', 'Visual workflow editing and step-level controls'],
              ['Workflow list', 'Owners, collaborators, statuses, and live test access'],
              ['Run review', 'Execution history and simulated result inspection'],
            ].map(([label, value]) => (
              <div key={label} className="ff-subpanel p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {label}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div id="dashboard-builder">
        <AutomationBuilder />
      </div>

      <div id="dashboard-workflows">
        <WorkflowList requestedWorkflow={workflowSelectionRequest} onOpenRunHistory={onOpenRunHistory} />
      </div>

      <div id="dashboard-run-history">
        <RunHistorySection onOpenWorkflowHistory={onOpenRunHistory} />
      </div>
    </AppShell>
  )
}
