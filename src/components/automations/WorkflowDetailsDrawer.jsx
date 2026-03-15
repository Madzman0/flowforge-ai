import { createElement, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  Bot,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  Eye,
  History,
  LoaderCircle,
  PanelRightClose,
  PencilLine,
  PlayCircle,
  PlugZap,
  TimerReset,
  Waypoints,
  Workflow,
} from 'lucide-react'

const MotionDiv = motion.div
const MotionAside = motion.aside

const statusClasses = {
  Active: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Paused: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
  Draft: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
  Failed: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
}

const logStyles = {
  success: { icon: CircleCheckBig, classes: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' },
  info: { icon: Activity, classes: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200' },
  warning: { icon: CircleAlert, classes: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200' },
  error: { icon: CircleAlert, classes: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200' },
}

function DetailSection({ icon: Icon, title, children }) {
  return (
    <section className="ff-subpanel p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {createElement(Icon, { className: 'h-4 w-4' })}
        </div>
        <h3 className="text-sm font-medium text-slate-950 dark:text-white">{title}</h3>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function WorkflowDetailsDrawer({
  isOpen,
  workflow,
  details,
  onClose,
  onOpenEditor,
  onOpenRunHistory,
  onOpenTestResults,
  onRunTest,
  onStatusChange,
}) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640)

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

  return (
    <AnimatePresence>
      {isOpen && workflow && details ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[80] bg-slate-950/50"
          onClick={onClose}
        >
          <div className={`flex h-full ${isMobile ? 'items-end' : 'justify-end'}`}>
            <MotionAside
              role="dialog"
              aria-modal="true"
              aria-label={`${workflow.name} details`}
              initial={isMobile ? { y: '100%' } : { x: '100%' }}
              animate={isMobile ? { y: 0 } : { x: 0 }}
              exit={isMobile ? { y: '100%' } : { x: '100%' }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className={`flex w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 ${
                isMobile
                  ? 'max-h-[92vh] rounded-t-2xl border-t border-slate-200 dark:border-slate-800'
                  : 'h-full border-l border-slate-200 dark:border-slate-800 sm:max-w-[720px]'
              }`}
            >
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-950 sm:px-6">
                {isMobile ? (
                  <div className="mb-4 flex justify-center">
                    <span className="h-1.5 w-14 rounded-full bg-slate-300 dark:bg-slate-700" />
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${statusClasses[workflow.status] ?? statusClasses.Draft}`}>
                        {workflow.status}
                      </span>
                      <span className="ff-pill">{workflow.triggerType}</span>
                    </div>
                    <h2 className="mt-3 break-words text-2xl font-semibold text-slate-950 dark:text-white">
                      {workflow.name}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {workflow.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="ff-button ff-button-secondary ff-icon-button"
                    aria-label="Close workflow details"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Last run</p>
                    <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{details.lastRunTime}</p>
                  </div>
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Success rate</p>
                    <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{workflow.successRate}</p>
                  </div>
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Execution time</p>
                    <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{workflow.estimatedExecutionTime}</p>
                  </div>
                  <div className="ff-subpanel p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Primary channel</p>
                    <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{workflow.channel}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onRunTest?.(workflow.id)}
                    className="ff-button ff-button-primary"
                    disabled={workflow.testState === 'processing'}
                  >
                    {workflow.testState === 'processing' ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <PlayCircle className="h-4 w-4" />
                    )}
                    {workflow.testState === 'processing' ? 'Running test...' : 'Run test'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRunHistory?.(workflow.id)}
                    className="ff-button ff-button-secondary"
                  >
                    <History className="h-4 w-4" />
                    Run history
                  </button>
                  {details.latestTestRun ? (
                    <button
                      type="button"
                      onClick={() => onOpenTestResults?.(workflow.id)}
                      className="ff-button ff-button-secondary"
                    >
                      <Eye className="h-4 w-4" />
                      View results
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onOpenEditor?.(workflow.id)}
                    className="ff-button ff-button-secondary"
                  >
                    <PencilLine className="h-4 w-4" />
                    Edit workflow
                  </button>
                  {['Active', 'Paused', 'Draft'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onStatusChange?.(workflow.id, status)}
                      className={`ff-button ${workflow.status === status ? 'ff-button-primary' : 'ff-button-secondary'}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                {workflow.testState !== 'idle' ? (
                  <div
                    className={`mt-4 rounded-xl border px-4 py-3 ${
                      workflow.testState === 'processing'
                        ? 'border-sky-500/20 bg-sky-500/10'
                        : workflow.testState === 'warning'
                          ? 'border-amber-500/20 bg-amber-500/10'
                        : workflow.testState === 'success'
                          ? 'border-emerald-500/20 bg-emerald-500/10'
                          : 'border-rose-500/20 bg-rose-500/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-950 dark:text-white">
                          {workflow.testState === 'processing'
                            ? workflow.executionStage
                            : workflow.testState === 'warning'
                              ? 'Execution completed with review required'
                            : workflow.testState === 'success'
                              ? 'Execution finished successfully'
                              : 'Execution failed during validation'}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {workflow.testState === 'processing'
                            ? 'Demo execution is simulating workflow steps in real time.'
                            : `Last run updated ${details.lastRunTime}.`}
                        </p>
                      </div>
                      <span className="ff-pill">
                        {workflow.testState === 'processing' ? `${workflow.executionProgress}%` : 'Complete'}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/60 dark:bg-slate-950/40">
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${
                          workflow.testState === 'processing'
                            ? 'bg-sky-500'
                            : workflow.testState === 'warning'
                              ? 'bg-amber-500'
                            : workflow.testState === 'success'
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${workflow.executionProgress}%` }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                <div className="space-y-4">
                  <DetailSection icon={PlugZap} title="Connected apps">
                    <div className="flex flex-wrap gap-2">
                      {details.connectedApps.map((app) => (
                        <span key={app} className="ff-pill">
                          {app}
                        </span>
                      ))}
                    </div>
                  </DetailSection>

                  <div className="grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(240px,0.92fr)]">
                    <DetailSection icon={Workflow} title="Execution flow">
                      <div className="space-y-3">
                        {details.executionFlow.map((step, index) => (
                          <div key={step} className="ff-panel flex gap-3 p-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                              {index + 1}
                            </div>
                            <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{step}</p>
                          </div>
                        ))}
                      </div>
                    </DetailSection>

                    <DetailSection icon={TimerReset} title="Key metrics">
                      <div className="space-y-3">
                        {details.metrics.map((metric) => (
                          <div key={metric.label} className="ff-panel p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              {metric.label}
                            </p>
                            <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{metric.value}</p>
                          </div>
                        ))}
                      </div>
                    </DetailSection>
                  </div>

                  <DetailSection icon={Waypoints} title="Recent logs">
                    <div className="space-y-3">
                      {details.recentLogs.map((log) => {
                        const style = logStyles[log.level] ?? logStyles.info
                        const Icon = style.icon

                        return (
                          <div key={`${log.time}-${log.message}`} className="ff-panel p-4">
                            <div className="flex items-start gap-3">
                              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${style.classes}`}>
                                {createElement(Icon, { className: 'h-4 w-4' })}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${style.classes}`}>
                                    {log.level}
                                  </span>
                                  <span className="ff-pill">
                                    <Clock3 className="h-3.5 w-3.5" />
                                    {log.time}
                                  </span>
                                </div>
                                <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">{log.message}</p>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </DetailSection>

                  <DetailSection icon={Bot} title="Runtime profile">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="ff-panel p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Owner</p>
                        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{workflow.owner}</p>
                      </div>
                      <div className="ff-panel p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Collaborators</p>
                        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
                          {workflow.collaborators?.length ? workflow.collaborators.join(', ') : 'No collaborators yet'}
                        </p>
                      </div>
                      <div className="ff-panel p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Weekly runs</p>
                        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{workflow.runs}</p>
                      </div>
                      <div className="ff-panel p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Primary channel</p>
                        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{workflow.channel}</p>
                      </div>
                    </div>
                  </DetailSection>
                </div>
              </div>
            </MotionAside>
          </div>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
