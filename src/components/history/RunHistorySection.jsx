import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import {
  ChevronDown,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  History,
  TimerReset,
} from 'lucide-react'
import DemoStatePanel from '../ui/DemoStatePanel'
import { useDemo } from '../../context/DemoContext'

const MotionDiv = motion.div

const statusStyles = {
  Success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Warning: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
  Failed: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
  Scheduled: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
}

export default function RunHistorySection({ onOpenWorkflowHistory }) {
  const { filteredWorkflows, runHistoryFeed } = useDemo()
  const [expandedRunId, setExpandedRunId] = useState(null)

  const workflowIds = useMemo(() => new Set(filteredWorkflows.map((workflow) => workflow.id)), [filteredWorkflows])
  const visibleRuns = useMemo(
    () => runHistoryFeed.filter((run) => workflowIds.has(run.workflowId)).slice(0, 8),
    [runHistoryFeed, workflowIds],
  )

  return (
    <section className="ff-panel p-5 sm:p-6 lg:p-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Run history
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
            Recent workflow executions
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            Inspect recent runs, review failure reasons, and open workflow-specific execution history without leaving the dashboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="ff-pill">{visibleRuns.length} runs in view</span>
          <span className="ff-pill">{filteredWorkflows.length} workflows scoped</span>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {visibleRuns.length === 0 ? (
          <DemoStatePanel
            icon={History}
            title="No recent runs for the current filters"
            description="Adjust dashboard filters or run a workflow test to populate execution history in demo mode."
          />
        ) : null}

        {visibleRuns.map((run) => {
          const isExpanded = expandedRunId === run.id
          const statusClass = statusStyles[run.status] ?? statusStyles.Success
          const StatusIcon =
            run.status === 'Success' ? CircleCheckBig : run.status === 'Scheduled' ? History : CircleAlert

          return (
            <div key={run.id} className="ff-subpanel overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedRunId((current) => (current === run.id ? null : run.id))}
                className="flex w-full flex-col gap-4 px-4 py-4 text-left md:flex-row md:items-start"
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${statusClass}`}>
                  <StatusIcon className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${statusClass}`}>
                      {run.status}
                    </span>
                    <span className="truncate text-sm font-medium text-slate-950 dark:text-white">
                      {run.workflowName}
                    </span>
                    <span className="ff-pill">{run.workflowCategory}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="ff-pill">
                      <Clock3 className="h-3.5 w-3.5" />
                      {run.timestamp}
                    </span>
                    <span className="ff-pill">
                      <TimerReset className="h-3.5 w-3.5" />
                      {run.duration}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">{run.outputSummary}</p>
                </div>

                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${isExpanded ? 'rotate-180' : ''}`} />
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
                    <div className="grid gap-3 px-4 py-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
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
                      <button
                        type="button"
                        onClick={() => onOpenWorkflowHistory?.(run.workflowId)}
                        className="ff-button ff-button-secondary self-start"
                      >
                        <History className="h-4 w-4" />
                        View workflow history
                      </button>
                      {run.failureReason ? (
                        <div className="ff-panel border border-rose-500/20 p-3 sm:col-span-2 xl:col-span-3">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-600 dark:text-rose-300">
                            Failure reason
                          </p>
                          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{run.failureReason}</p>
                        </div>
                      ) : null}
                      {run.status === 'Warning' && !run.failureReason ? (
                        <div className="ff-panel border border-amber-500/20 p-3 sm:col-span-2 xl:col-span-3">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-200">
                            Review note
                          </p>
                          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                            The run completed, but one low-confidence decision was kept behind a review checkpoint.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </MotionDiv>
                ) : null}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
