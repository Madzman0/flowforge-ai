import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import {
  ChevronDown,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  PanelRightClose,
  TimerReset,
} from 'lucide-react'

const MotionDiv = motion.div
const MotionAside = motion.aside

const statusStyles = {
  Success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Warning: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
  Failed: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
  Scheduled: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
}

function parseDuration(value) {
  return Number.parseFloat(String(value).replace(/[^\d.]/g, '')) || 0
}

export default function RunHistoryPanel({ isOpen, workflow, details, onClose }) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640)
  const [expandedRunId, setExpandedRunId] = useState(null)

  const runHistory = useMemo(() => details?.runHistory ?? [], [details])

  const summary = useMemo(() => {
    if (!runHistory.length) {
      return {
        totalRuns: 0,
        successRate: '0%',
        averageDuration: '0.0s',
      }
    }

    const successCount = runHistory.filter((run) => run.status === 'Success' || run.status === 'Warning').length
    const averageDuration =
      runHistory.reduce((sum, run) => sum + parseDuration(run.duration), 0) / runHistory.length

    return {
      totalRuns: runHistory.length,
      successRate: `${Math.round((successCount / runHistory.length) * 100)}%`,
      averageDuration: `${averageDuration.toFixed(1)}s`,
    }
  }, [runHistory])

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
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

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setExpandedRunId(runHistory[0]?.id ?? null)
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [workflow?.id, runHistory])

  return (
    <AnimatePresence>
      {isOpen && workflow && details ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[82] bg-slate-950/56"
          onClick={onClose}
        >
          <div className={`flex h-full ${isMobile ? 'items-end' : 'justify-end'}`}>
            <MotionAside
              role="dialog"
              aria-modal="true"
              aria-label={`${workflow.name} run history`}
              initial={isMobile ? { y: '100%' } : { x: '100%' }}
              animate={isMobile ? { y: 0 } : { x: 0 }}
              exit={isMobile ? { y: '100%' } : { x: '100%' }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className={`flex w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 ${
                isMobile
                  ? 'max-h-[94vh] rounded-t-2xl border-t border-slate-200 dark:border-slate-800'
                  : 'h-full border-l border-slate-200 dark:border-slate-800 sm:max-w-[760px]'
              }`}
            >
              <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:px-6">
                {isMobile ? (
                  <div className="mb-4 flex justify-center">
                    <span className="h-1.5 w-14 rounded-full bg-slate-300 dark:bg-slate-700" />
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Run history
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{workflow.name}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Review recent executions, durations, and failure reasons for this workflow.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="ff-button ff-button-secondary ff-icon-button"
                    aria-label="Close run history"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Total runs
                    </p>
                    <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{summary.totalRuns}</p>
                  </div>
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Success rate
                    </p>
                    <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{summary.successRate}</p>
                  </div>
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Avg. duration
                    </p>
                    <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{summary.averageDuration}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                {runHistory.length === 0 ? (
                  <div className="ff-subpanel px-6 py-10 text-center">
                    <p className="text-base font-medium text-slate-950 dark:text-white">No runs recorded yet</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                      Run a workflow test to populate execution history in demo mode.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {runHistory.map((run) => {
                      const isExpanded = expandedRunId === run.id
                      const statusClass = statusStyles[run.status] ?? statusStyles.Success
                      const StatusIcon =
                        run.status === 'Success' ? CircleCheckBig : run.status === 'Scheduled' ? Clock3 : CircleAlert

                      return (
                        <div key={run.id} className="ff-subpanel overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setExpandedRunId((current) => (current === run.id ? null : run.id))}
                            className="flex w-full items-start gap-3 px-4 py-4 text-left"
                          >
                            <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${statusClass}`}>
                              <StatusIcon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${statusClass}`}>
                                  {run.status}
                                </span>
                                <span className="ff-pill">
                                  <Clock3 className="h-3.5 w-3.5" />
                                  {run.timestamp}
                                </span>
                                <span className="ff-pill">
                                  <TimerReset className="h-3.5 w-3.5" />
                                  {run.duration}
                                </span>
                              </div>
                              <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">{run.outputSummary}</p>
                            </div>
                            <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded ? (
                              <MotionDiv
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.16 }}
                                className="overflow-hidden border-t border-slate-200 dark:border-slate-800"
                              >
                                <div className="grid gap-3 px-4 py-4 sm:grid-cols-2">
                                  <div className="ff-panel p-3">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                      Trigger
                                    </p>
                                    <p className="mt-2 text-sm text-slate-950 dark:text-white">{run.trigger}</p>
                                  </div>
                                  <div className="ff-panel p-3">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                      Steps completed
                                    </p>
                                    <p className="mt-2 text-sm text-slate-950 dark:text-white">{run.stepsCompleted}</p>
                                  </div>
                                  <div className="ff-panel p-3 sm:col-span-2">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                      Output summary
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{run.outputSummary}</p>
                                  </div>
                                  {run.failureReason ? (
                                    <div className="ff-panel border border-rose-500/20 p-3 sm:col-span-2">
                                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-600 dark:text-rose-300">
                                        Failure reason
                                      </p>
                                      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{run.failureReason}</p>
                                    </div>
                                  ) : null}
                                  {run.status === 'Warning' && !run.failureReason ? (
                                    <div className="ff-panel border border-amber-500/20 p-3 sm:col-span-2">
                                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-200">
                                        Review note
                                      </p>
                                      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                                        This run completed successfully, but the result stayed behind a review checkpoint.
                                      </p>
                                    </div>
                                  ) : null}
                                  <div className="ff-panel p-3 sm:col-span-2">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                      Connected apps
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                      {details.connectedApps.map((app) => (
                                        <span key={`${run.id}-${app}`} className="ff-pill">
                                          {app}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </MotionDiv>
                            ) : null}
                          </AnimatePresence>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </MotionAside>
          </div>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
