import { LineChart, PlugZap, Workflow } from 'lucide-react'

const overviewItems = [
  {
    icon: PlugZap,
    title: 'Connect your apps',
    description: 'Link your CRM, support, finance, and team tools into one workflow layer.',
  },
  {
    icon: Workflow,
    title: 'Build your workflow',
    description: 'Choose a trigger, add AI decision logic, and define the action path.',
  },
  {
    icon: LineChart,
    title: 'Monitor results',
    description: 'Track throughput, quality, sync health, and execution history from one place.',
  },
]

export default function PlatformOverview() {
  return (
    <section className="ff-panel p-4 sm:p-5 lg:p-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          How FlowForge works
        </p>
        <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white sm:text-2xl">
          A simple path from connected tools to automated results
        </h2>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {overviewItems.map((item, index) => {
          const Icon = item.icon

          return (
            <article key={item.title} className="ff-subpanel p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="ff-pill">Step {index + 1}</span>
              </div>
              <h3 className="mt-4 text-base font-medium text-slate-950 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
