import { useState } from 'react'
import { BarChart3, ChevronRight, CreditCard, ShieldCheck, Sparkles } from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

function formatUsageValue(value) {
  return typeof value === 'number' ? value.toLocaleString() : value
}

function UsageCard({ item }) {
  const ratio = item.ratio ?? 0
  const barClass =
    ratio >= 0.82
      ? 'bg-amber-500'
      : ratio >= 0.64
        ? 'bg-sky-500'
        : 'bg-slate-900 dark:bg-slate-100'

  return (
    <div className="ff-subpanel p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          {item.label}
        </p>
        <span className="ff-pill">
          {formatUsageValue(item.value)} / {item.limitLabel}
        </span>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900">
        <div className={`h-full rounded-full transition-[width] duration-300 ${barClass}`} style={{ width: `${Math.max(8, ratio * 100)}%` }} />
      </div>
    </div>
  )
}

export default function SubscriptionOverview({ compact = false }) {
  const { changeSubscriptionPlan, currentPlan, planUsage, subscription, subscriptionPlans } = useDemo()
  const [changingPlanId, setChangingPlanId] = useState('')

  async function handleChangePlan(planId) {
    setChangingPlanId(planId)
    await changeSubscriptionPlan(planId)
    setChangingPlanId('')
  }

  const usageItems = [planUsage.workflows, planUsage.integrations, planUsage.seats, planUsage.executions]

  return (
    <section className="ff-panel p-5 sm:p-6 lg:p-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Subscription
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
            {compact ? `${currentPlan.name} workspace plan` : 'Plans, limits, and billing usage'}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            {compact
              ? 'Review the current plan, usage allowances, and the upgrade path for security and scale features.'
              : 'Compare Starter, Pro, and Enterprise, review live workspace usage, and switch plans in demo mode without leaving the product.'}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Current plan
            </p>
            <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{currentPlan.name}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentPlan.priceLabel}</p>
          </div>
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Renewal
            </p>
            <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{subscription.renewalDate}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Auto-renews in demo mode</p>
          </div>
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Storage
            </p>
            <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{subscription.usage.storageUsedGb} GB</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentPlan.support}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {usageItems.map((item) => (
          <UsageCard key={item.label} item={item} />
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        {!compact ? (
          <div className="grid gap-4 xl:grid-cols-3">
            {subscriptionPlans.map((plan) => {
              const isCurrent = plan.id === currentPlan.id

              return (
                <article
                  key={plan.id}
                  className={`ff-subpanel flex h-full flex-col p-5 ${plan.recommended ? 'border-slate-300 dark:border-slate-700' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-slate-950 dark:text-white">{plan.name}</p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{plan.priceLabel}</p>
                    </div>
                    {plan.recommended ? <span className="ff-pill">Popular</span> : null}
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">{plan.summary}</p>

                  <div className="mt-4 space-y-2">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleChangePlan(plan.id)}
                    disabled={isCurrent || changingPlanId === plan.id}
                    className={`ff-button mt-5 w-full ${isCurrent ? 'ff-button-secondary' : 'ff-button-primary'} disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    {isCurrent ? 'Current plan' : changingPlanId === plan.id ? 'Applying...' : `Switch to ${plan.name}`}
                  </button>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="ff-subpanel p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-950 dark:text-white">Billing route</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Use the dedicated billing view to compare plans and switch the demo workspace tier.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                window.history.pushState({}, '', '/billing')
                window.dispatchEvent(new Event('flowforge:navigate'))
              }}
              className="ff-button ff-button-secondary mt-5"
            >
              Open billing view
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="space-y-4">
          <div className="ff-subpanel p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-950 dark:text-white">
                  {currentPlan.id === 'enterprise' ? 'Enterprise governance enabled' : `Upgrade path from ${currentPlan.name}`}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentPlan.upgradePrompt}</p>
              </div>
            </div>
          </div>

          <div className="ff-subpanel p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-950 dark:text-white">Billing realism</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Usage, plan limits, and upgrade copy update live across the demo when the current plan changes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
