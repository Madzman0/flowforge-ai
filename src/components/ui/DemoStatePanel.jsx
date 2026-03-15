import { createElement } from 'react'

export default function DemoStatePanel({
  icon,
  eyebrow,
  title,
  description,
  tone = 'neutral',
  actions = [],
  className = '',
}) {
  const toneClasses = {
    neutral: 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70',
    success: 'border-emerald-500/20 bg-emerald-500/10',
    warning: 'border-amber-500/20 bg-amber-500/10',
  }

  return (
    <div className={`ff-subpanel border px-6 py-8 text-center ${toneClasses[tone] ?? toneClasses.neutral} ${className}`}>
      {icon ? (
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {createElement(icon, { className: 'h-5 w-5' })}
        </div>
      ) : null}
      {eyebrow ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          {eyebrow}
        </p>
      ) : null}
      <h3 className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">{title}</h3>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
        {description}
      </p>
      {actions.length > 0 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className={`ff-button ${action.variant === 'primary' ? 'ff-button-primary' : 'ff-button-secondary'}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
