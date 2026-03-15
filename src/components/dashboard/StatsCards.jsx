import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Cpu,
  Gauge,
  ShieldCheck,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const icons = {
  automations: Bot,
  latency: Gauge,
  guardrails: ShieldCheck,
  compute: Cpu,
}

const quickCopy = {
  automations: 'Active AI workflows in production.',
  latency: 'Typical completion time per workflow.',
  guardrails: 'Runs that passed policy checks.',
  compute: 'Efficiency gained from AI routing.',
}

export default function StatsCards() {
  const {
    derivedStats,
    analyticsRange,
    analyticsLoading,
    filteredIntegrations,
    filteredWorkflows,
    workflowFilters,
  } = useDemo()

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Platform snapshot
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
            What FlowForge AI is handling right now
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            See workflow volume, response speed, safety coverage, and routing efficiency at a glance.
          </p>
        </div>

        <span className="ff-pill self-start">
          {analyticsLoading
            ? 'Updating...'
            : analyticsRange === '30d'
              ? 'Last 30 days'
              : analyticsRange === 'realtime'
                ? 'Realtime'
                : 'Last 7 days'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="ff-pill">{filteredWorkflows.length} workflows included</span>
        <span className="ff-pill">{filteredIntegrations.length} connected apps in scope</span>
        <span className="ff-pill">
          {workflowFilters.status === 'All' ? 'All statuses' : workflowFilters.status}
        </span>
        <span className="ff-pill">
          {workflowFilters.category === 'All' ? 'All categories' : workflowFilters.category}
        </span>
        <span className="ff-pill">
          {workflowFilters.integrationGroup === 'All' ? 'All app groups' : workflowFilters.integrationGroup}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {derivedStats.map((stat) => {
          const Icon = icons[stat.icon]
          const TrendIcon = stat.trend === 'up' ? ArrowUpRight : ArrowDownRight
          const trendClasses =
            stat.trend === 'up'
              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
              : 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200'

          return (
            <article key={stat.label} className="ff-panel p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                  <Icon className="h-4 w-4" />
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium ${trendClasses}`}
                >
                  <TrendIcon className="h-3.5 w-3.5" />
                  {stat.change}
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{stat.value}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {quickCopy[stat.icon]}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
