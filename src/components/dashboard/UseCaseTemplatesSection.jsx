import { CircleDollarSign, Headset, UserRoundSearch } from 'lucide-react'

const useCases = [
  {
    icon: UserRoundSearch,
    title: 'Lead qualification',
    description: 'Score new leads, enrich company context, and route the strongest opportunities to sales.',
    templateId: 'lead-qualification',
  },
  {
    icon: Headset,
    title: 'Support ticket routing',
    description: 'Classify inbound requests, detect urgency, and send tickets to the right support path.',
    templateId: 'support-intake',
  },
  {
    icon: CircleDollarSign,
    title: 'Invoice follow-up automation',
    description: 'Detect finance exceptions, package the context, and notify the right approver automatically.',
    templateId: 'finance-exception',
  },
]

export default function UseCaseTemplatesSection({ onUseTemplate, onBrowseTemplates }) {
  return (
    <section className="ff-panel p-5 sm:p-6 lg:p-7">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Example templates
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
            Start with workflows businesses already understand
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            Pick a simple real-world automation pattern and move directly into a believable FlowForge workflow setup.
          </p>
        </div>

        <button type="button" onClick={onBrowseTemplates} className="ff-button ff-button-secondary self-start">
          Browse full library
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {useCases.map((item) => {
          const Icon = item.icon

          return (
            <article key={item.title} className="ff-subpanel p-4 sm:p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-base font-medium text-slate-950 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.description}</p>
              <button
                type="button"
                onClick={() => onUseTemplate?.(item.templateId)}
                className="ff-button ff-button-secondary mt-5"
              >
                Use template
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
