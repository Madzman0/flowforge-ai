import SubscriptionOverview from '../components/billing/SubscriptionOverview'
import IntegrationsSection from '../components/integrations/IntegrationsSection'
import AppShell from '../components/layout/AppShell'
import { useDemo } from '../context/DemoContext'

export default function IntegrationsPage({ onOpenAssistant, onOpenCommandPalette, onOpenCreateWorkflow }) {
  const { currentPlan, filteredIntegrations } = useDemo()

  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      topbar={{
        badgeLabel: 'Integrations',
        title: 'Connect the apps that power your automation workflows',
        description:
          'Manage connected business systems, inspect sync health, and understand how integration scope impacts the workspace.',
        actionLabel: 'Create workflow',
        highlights: ['Connected apps', 'Sync health', 'Plan-aware limits'],
        searchPlaceholder: 'Search integrations, sync states, or app groups',
        onAction: onOpenCreateWorkflow,
      }}
    >
      <section className="ff-panel p-5 sm:p-6 lg:p-7">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Integration operations
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              Keep every connected system healthy and visible
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              This page keeps app health, reconnection work, and plan-aware capacity in one place so the integration story feels intentional instead of buried inside the overview.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Current plan
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{currentPlan.name}</p>
            </div>
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Integrations in scope
              </p>
              <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{filteredIntegrations.length}</p>
            </div>
          </div>
        </div>
      </section>

      <IntegrationsSection />
      <SubscriptionOverview compact />
    </AppShell>
  )
}
