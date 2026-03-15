import { ArrowRight, Layers3, Sparkles } from 'lucide-react'

export default function DashboardHeroSection({ onCreateWorkflow, onBrowseTemplates }) {
  return (
    <section className="ff-panel overflow-hidden p-5 sm:p-6 lg:p-7">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] xl:items-end">
        <div>
          <span className="ff-pill">
            <Sparkles className="h-3.5 w-3.5" />
            AI automation for modern operations teams
          </span>
          <h2 className="mt-4 max-w-4xl text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Build AI-powered workflows that automate business operations and connect your tools.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
            FlowForge AI helps teams turn triggers from support, revenue, finance, and internal systems into reliable workflows they can launch, inspect, and improve from one workspace.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => onCreateWorkflow?.()} className="ff-button ff-button-primary">
              Create workflow
              <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={onBrowseTemplates} className="ff-button ff-button-secondary">
              Browse templates
              <Layers3 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {[
            ['Built for', 'Support, revenue, finance, and internal operations'],
            ['Core workflow', 'Connect apps, run AI logic, and trigger downstream actions'],
            ['What teams track', 'Throughput, quality, sync health, and execution history'],
          ].map(([label, value]) => (
            <div key={label} className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <p className="mt-2 text-sm font-medium leading-6 text-slate-950 dark:text-white">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
