import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  CircleAlert,
  CircleX,
  Info,
  X,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const MotionDiv = motion.div

const toneIcons = {
  success: CheckCircle2,
  warning: CircleAlert,
  info: Info,
  error: CircleX,
}

const toneLabels = {
  success: 'Success',
  warning: 'Warning',
  info: 'Info',
  error: 'Error',
}

const toneClasses = {
  success: {
    badge: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
    rail: 'bg-emerald-500',
  },
  warning: {
    badge: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
    rail: 'bg-amber-500',
  },
  info: {
    badge: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
    rail: 'bg-sky-500',
  },
  error: {
    badge: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
    rail: 'bg-rose-500',
  },
}

export default function ToastRegion() {
  const { dismissToast, toasts } = useDemo()

  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col gap-3 sm:left-auto sm:right-4 sm:w-[380px]">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = toneIcons[toast.tone] ?? Info
          const tone = toneClasses[toast.tone] ?? toneClasses.info
          const toneLabel = toneLabels[toast.tone] ?? toneLabels.info

          return (
            <MotionDiv
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative p-4">
                <div className="flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tone.badge}`}>
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            {toneLabel}
                          </span>
                          <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            FlowForge AI
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
                          {toast.title}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => dismissToast(toast.id)}
                        className="ff-button ff-button-secondary ff-icon-button h-8 w-8 min-h-8"
                        aria-label="Dismiss notification"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {toast.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                <MotionDiv
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: (toast.duration ?? 3400) / 1000, ease: 'linear' }}
                  className={`h-full origin-left ${tone.rail}`}
                />
              </div>
            </MotionDiv>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
