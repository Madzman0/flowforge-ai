import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bot,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  LoaderCircle,
  PanelRightClose,
  PlayCircle,
  Route,
  ShieldCheck,
  TimerReset,
  Zap,
} from 'lucide-react'

const MotionDiv = motion.div
const MotionSection = motion.section

const statusStyles = {
  Processing: {
    icon: LoaderCircle,
    badge: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
    iconWrap: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
    iconClassName: 'animate-spin',
  },
  Success: {
    icon: CircleCheckBig,
    badge: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
    iconWrap: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
    iconClassName: '',
  },
  Warning: {
    icon: CircleAlert,
    badge: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
    iconWrap: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
    iconClassName: '',
  },
  Failed: {
    icon: CircleAlert,
    badge: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
    iconWrap: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
    iconClassName: '',
  },
  Pending: {
    icon: Clock3,
    badge: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    iconWrap: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    iconClassName: '',
  },
}

function ResultStat({ icon, label, value }) {
  const Icon = icon

  return (
    <div className="ff-subpanel p-4">
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <Icon className="h-4 w-4" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">{label}</p>
      </div>
      <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">{value}</p>
    </div>
  )
}

function InsightCard({ icon, title, children, className = '' }) {
  const Icon = icon

  return (
    <section className={`ff-subpanel p-4 ${className}`}>
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-medium text-slate-950 dark:text-white">{title}</h3>
      </div>
      <div className="mt-4 text-sm leading-6 text-slate-700 dark:text-slate-300">{children}</div>
    </section>
  )
}

export default function TestRunResultsModal({ isOpen, workflow, details, onClose, onRunTest }) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640)
  const latestTestRun = details?.latestTestRun ?? null
  const activeStatusStyle = latestTestRun ? statusStyles[latestTestRun.status] ?? statusStyles.Success : statusStyles.Pending
  const ActiveStatusIcon = activeStatusStyle.icon

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth < 640)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <AnimatePresence>
      {isOpen && workflow ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[96] bg-slate-950/58"
          onClick={onClose}
        >
          <div className={`flex min-h-screen px-4 py-6 sm:px-6 ${isMobile ? 'items-end' : 'items-center justify-center'}`}>
            <MotionSection
              role="dialog"
              aria-modal="true"
              aria-label={`${workflow.name} test run results`}
              initial={isMobile ? { opacity: 0, y: 24 } : { opacity: 0, y: 16, scale: 0.98 }}
              animate={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, scale: 1 }}
              exit={isMobile ? { opacity: 0, y: 24 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className={`ff-panel flex w-full flex-col overflow-hidden ${
                isMobile
                  ? 'max-h-[94vh] rounded-t-2xl'
                  : 'max-h-[92vh] max-w-6xl rounded-2xl'
              }`}
            >
              <div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800 sm:px-6">
                {isMobile ? (
                  <div className="mb-4 flex justify-center">
                    <span className="h-1.5 w-14 rounded-full bg-slate-300 dark:bg-slate-700" />
                  </div>
                ) : null}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${activeStatusStyle.badge}`}>
                        <ActiveStatusIcon className={`h-3.5 w-3.5 ${activeStatusStyle.iconClassName}`} />
                        {latestTestRun?.status ?? 'Pending'}
                      </span>
                      <span className="ff-pill">{workflow.triggerType}</span>
                    </div>
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Test run results
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{workflow.name}</h2>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {latestTestRun?.summaryText ??
                        'Run a workflow test to see the simulated AI reasoning, decision output, and final downstream action.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onRunTest?.(workflow.id)}
                      disabled={workflow.testState === 'processing'}
                      className="ff-button ff-button-primary"
                    >
                      {workflow.testState === 'processing' ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <PlayCircle className="h-4 w-4" />
                      )}
                      {workflow.testState === 'processing' ? 'Running...' : 'Run again'}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="ff-button ff-button-secondary ff-icon-button"
                      aria-label="Close test run results"
                    >
                      <PanelRightClose className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {latestTestRun ? (
                  <>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900">
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${
                          latestTestRun.status === 'Processing'
                            ? 'bg-sky-500'
                            : latestTestRun.status === 'Failed'
                              ? 'bg-rose-500'
                              : latestTestRun.status === 'Warning'
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                        }`}
                        style={{ width: `${latestTestRun.progress}%` }}
                      />
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <ResultStat icon={Clock3} label="Started" value={latestTestRun.startedAtLabel} />
                      <ResultStat icon={TimerReset} label="Duration" value={latestTestRun.totalDuration} />
                      <ResultStat icon={Zap} label="Trigger" value={latestTestRun.triggerLabel} />
                      <ResultStat
                        icon={ShieldCheck}
                        label="Result"
                        value={latestTestRun.summaryTitle}
                      />
                    </div>
                  </>
                ) : null}
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                {!latestTestRun ? (
                  <div className="ff-subpanel px-6 py-10 text-center">
                    <p className="text-base font-medium text-slate-950 dark:text-white">No test results yet</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                      Start a test run to inspect the simulated execution path, AI output, and final actions.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
                    <section className="ff-subpanel p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Execution steps
                          </p>
                          <h3 className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">
                            Simulated workflow execution
                          </h3>
                        </div>
                        <span className="ff-pill">{latestTestRun.steps.length} steps</span>
                      </div>

                      <div className="mt-5 space-y-4">
                        {latestTestRun.steps.map((step, index) => {
                          const stepStyle = statusStyles[step.status] ?? statusStyles.Pending
                          const StepIcon = stepStyle.icon

                          return (
                            <div key={step.id} className="relative pl-14">
                              {index < latestTestRun.steps.length - 1 ? (
                                <span className="absolute left-[19px] top-10 h-[calc(100%-1rem)] w-px bg-slate-200 dark:bg-slate-800" />
                              ) : null}
                              <div className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl border ${stepStyle.iconWrap}`}>
                                <StepIcon className={`h-4 w-4 ${stepStyle.iconClassName}`} />
                              </div>
                              <div className="ff-panel p-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <p className="text-sm font-medium text-slate-950 dark:text-white">{step.title}</p>
                                      <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${stepStyle.badge}`}>
                                        {step.status}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{step.description}</p>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <span className="ff-pill">{step.timestamp}</span>
                                    <span className="ff-pill">{step.duration}</span>
                                  </div>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">{step.detail}</p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </section>

                    <div className="space-y-4">
                      <InsightCard icon={Bot} title="AI output">
                        <p>{latestTestRun.aiOutput}</p>
                      </InsightCard>

                      <InsightCard icon={Route} title="Decision result">
                        <p>{latestTestRun.decisionResult}</p>
                      </InsightCard>

                      <InsightCard icon={Zap} title="Final action">
                        <p>{latestTestRun.finalAction}</p>
                      </InsightCard>

                      {latestTestRun.warningText ? (
                        <InsightCard icon={CircleAlert} title="Warning note" className="border border-amber-500/20">
                          <p>{latestTestRun.warningText}</p>
                        </InsightCard>
                      ) : null}

                      {latestTestRun.failureReason ? (
                        <InsightCard icon={CircleAlert} title="Failure reason" className="border border-rose-500/20">
                          <p>{latestTestRun.failureReason}</p>
                        </InsightCard>
                      ) : null}

                      <InsightCard icon={ShieldCheck} title="Run summary">
                        <div className="space-y-3">
                          <p>{latestTestRun.summaryTitle}</p>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="ff-panel p-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                Finished
                              </p>
                              <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
                                {latestTestRun.finishedAtLabel ?? 'Waiting for completion'}
                              </p>
                            </div>
                            <div className="ff-panel p-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                Connected apps
                              </p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {(details?.connectedApps ?? []).map((app) => (
                                  <span key={app} className="ff-pill">
                                    {app}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </InsightCard>
                    </div>
                  </div>
                )}
              </div>
            </MotionSection>
          </div>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
