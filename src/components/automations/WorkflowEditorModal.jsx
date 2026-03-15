import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  PanelRightClose,
  RotateCcw,
  Save,
  Settings2,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const MotionDiv = motion.div
const MotionSection = motion.section

function stripExecutionPrefix(step, fallback) {
  if (!step) {
    return fallback
  }

  return String(step)
    .replace(/^Listen for trigger:\s*/i, '')
    .replace(/^Check condition:\s*/i, '')
    .replace(/^Complete action:\s*/i, '')
    .replace(/\.$/, '')
}

function buildInitialForm(workflow, details) {
  return {
    name: workflow?.name ?? '',
    description: workflow?.description ?? '',
    triggerType: workflow?.triggerType ?? '',
    condition: stripExecutionPrefix(details?.executionFlow?.[2], 'Route based on business rules'),
    action: stripExecutionPrefix(details?.executionFlow?.[3], 'Send final action payload'),
    status: workflow?.status ?? 'Draft',
  }
}

export default function WorkflowEditorModal({ isOpen, workflow, details, onClose }) {
  const { saveWorkflowEdits } = useDemo()
  const initialForm = useMemo(() => buildInitialForm(workflow, details), [workflow, details])
  const [form, setForm] = useState(initialForm)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSaving) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, isSaving, onClose])

  const isDirty = JSON.stringify(form) !== JSON.stringify(initialForm)

  async function handleSave() {
    if (!workflow || !details || !isDirty) {
      return
    }

    setIsSaving(true)
    await saveWorkflowEdits(workflow.id, form)
    setIsSaving(false)
    onClose()
  }

  function handleDiscard() {
    setForm(initialForm)
  }

  return (
    <AnimatePresence>
      {isOpen && workflow && details ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[94] bg-slate-950/55"
          onClick={() => {
            if (!isSaving) {
              onClose()
            }
          }}
        >
          <div className="flex min-h-screen items-center justify-center px-4 py-6 sm:px-6">
            <MotionSection
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="ff-panel flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden"
            >
              <div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800 sm:px-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Workflow editor
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
                      Edit workflow configuration
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Update the workflow name, trigger, routing condition, action steps, and publishing status without leaving the dashboard.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSaving}
                    className="ff-button ff-button-secondary ff-icon-button"
                    aria-label="Close workflow editor"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
                  <div className="space-y-5">
                    <div className="ff-subpanel p-4 sm:p-5">
                      <div className="grid gap-4 md:grid-cols-2">
                        <label className="block md:col-span-2">
                          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Workflow name
                          </span>
                          <span className="ff-field">
                            <input
                              type="text"
                              value={form.name}
                              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                              placeholder="Workflow name"
                            />
                          </span>
                        </label>

                        <label className="block md:col-span-2">
                          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Description
                          </span>
                          <span className="ff-field min-h-[112px] items-start">
                            <textarea
                              value={form.description}
                              onChange={(event) =>
                                setForm((current) => ({ ...current, description: event.target.value }))
                              }
                              placeholder="Describe what this workflow automates"
                              className="min-h-[96px] w-full resize-none bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
                            />
                          </span>
                        </label>

                        <label className="block">
                          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Trigger
                          </span>
                          <span className="ff-field">
                            <input
                              type="text"
                              value={form.triggerType}
                              onChange={(event) =>
                                setForm((current) => ({ ...current, triggerType: event.target.value }))
                              }
                              placeholder="What starts this workflow?"
                            />
                          </span>
                        </label>

                        <label className="block">
                          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Status
                          </span>
                          <span className="ff-field">
                            <select
                              value={form.status}
                              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                            >
                              {['Active', 'Paused', 'Draft'].map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </span>
                        </label>

                        <label className="block">
                          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Condition
                          </span>
                          <span className="ff-field min-h-[112px] items-start">
                            <textarea
                              value={form.condition}
                              onChange={(event) =>
                                setForm((current) => ({ ...current, condition: event.target.value }))
                              }
                              placeholder="Describe the branching or decision rule"
                              className="min-h-[96px] w-full resize-none bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
                            />
                          </span>
                        </label>

                        <label className="block">
                          <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            Actions
                          </span>
                          <span className="ff-field min-h-[112px] items-start">
                            <textarea
                              value={form.action}
                              onChange={(event) =>
                                setForm((current) => ({ ...current, action: event.target.value }))
                              }
                              placeholder="Describe the final actions or outputs"
                              className="min-h-[96px] w-full resize-none bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white"
                            />
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <aside className="space-y-4">
                    <div className="ff-subpanel p-4 sm:p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                          <Settings2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-950 dark:text-white">Editing live draft state</p>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Saving will update the workflow list, details drawer, and activity timeline.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="ff-subpanel p-4 sm:p-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        Edit preview
                      </p>
                      <h3 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">
                        {form.name || 'Untitled workflow'}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        {form.description || 'Add a short explanation so operators understand how this workflow should behave.'}
                      </p>

                      <div className="mt-4 grid gap-3">
                        {[
                          ['Trigger', form.triggerType],
                          ['Condition', form.condition],
                          ['Actions', form.action],
                          ['Status', form.status],
                        ].map(([label, value]) => (
                          <div key={label} className="ff-panel p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              {label}
                            </p>
                            <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`ff-subpanel p-4 sm:p-5 ${
                        isDirty
                          ? 'border-amber-500/20 bg-amber-500/10'
                          : 'border-emerald-500/20 bg-emerald-500/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {isDirty ? (
                          <RotateCcw className="h-5 w-5 text-amber-700 dark:text-amber-200" />
                        ) : (
                          <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-200" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-slate-950 dark:text-white">
                            {isDirty ? 'Unsaved changes' : 'All changes saved'}
                          </p>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            {isDirty
                              ? 'Review the updated configuration and save when you are ready.'
                              : 'This workflow matches the current saved demo state.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </aside>
                </div>
              </div>

              <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Workflow edits stay frontend-only, but propagate across the demo experience like a real SaaS product.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleDiscard}
                      disabled={!isDirty || isSaving}
                      className="ff-button ff-button-secondary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Discard changes
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={!isDirty || isSaving}
                      className="ff-button ff-button-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSaving ? <RotateCcw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      {isSaving ? 'Saving...' : 'Save changes'}
                      {!isSaving ? <ArrowRight className="h-4 w-4" /> : null}
                    </button>
                  </div>
                </div>
              </div>
            </MotionSection>
          </div>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
