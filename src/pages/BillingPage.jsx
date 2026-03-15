import SubscriptionOverview from '../components/billing/SubscriptionOverview'
import AppShell from '../components/layout/AppShell'

export default function BillingPage({ onOpenAssistant, onOpenCommandPalette, onOpenCreateWorkflow }) {
  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      topbar={{
        badgeLabel: 'Billing',
        title: 'Monitor plans, limits, and workspace usage',
        description:
          'Keep billing language, plan comparisons, and usage capacity on a dedicated page so subscription state feels like a real product area.',
        actionLabel: 'Create workflow',
        highlights: ['Plan comparison', 'Usage limits', 'Upgrade path'],
        searchPlaceholder: 'Search plans, billing usage, or subscription controls',
        onAction: onOpenCreateWorkflow,
      }}
    >
      <SubscriptionOverview />
    </AppShell>
  )
}
