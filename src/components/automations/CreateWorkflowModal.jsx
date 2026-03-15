import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  CopyPlus,
  FilePlus2,
  Layers3,
  PanelRightClose,
  PlayCircle,
  WandSparkles,
} from 'lucide-react'
import DemoStatePanel from '../ui/DemoStatePanel'
import { useDemo } from '../../context/DemoContext'
import { workflowTemplates } from '../../data/mockData'

const MotionDiv = motion.div
const MotionSection = motion.section

const triggerOptions = [
  ...new Set([
    ...workflowTemplates.map((template) => template.triggerType),
    'Slack message posted in request channel',
  ]),
]

const actionOptions = [
  ...new Set([
    ...workflowTemplates.map((template) => template.actionType),
    'Send Gmail summary and update spreadsheet',
  ]),
]

function blankWorkflowDraft() {
  return {
    name: '',
    triggerType: triggerOptions[0],
    actionType: actionOptions[0],
    category: 'Operations',
  }
}

function getInitialForm(initialMode, template) {
  return {
    name: initialMode === 'blank' ? '' : template.title,
    triggerType: template.triggerType,
    actionType: template.actionType,
    category: initialMode === 'blank' ? 'Operations' : template.category,
  }
}

export default function CreateWorkflowModal({
  initialTemplateId = workflowTemplates[0].id,
  initialMode = 'template',
  isOpen,
  onClose,
}) {
  const { createWorkflow, currentPlan, planUsage, pushToast } = useDemo()
  const initialTemplate =
    workflowTemplates.find((template) => template.id === initialTemplateId) ?? workflowTemplates[0]
  const [startMode, setStartMode] = useState(initialMode)
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplate.id)
  const [form, setForm] = useState(() => getInitialForm(initialMode, initialTemplate))
  const [isSaving, setIsSaving] = useState(false)
  const [createdWorkflow, setCreatedWorkflow] = useState(null)

  const selectedTemplate =
    workflowTemplates.find((template) => template.id === selectedTemplateId) ?? workflowTemplates[0]

  const summaryItems = useMemo(
    () => [
      ['Trigger', form.triggerType],
      ['Action', form.actionType],
      ['Category', form.category],
      ['Plan', `${currentPlan.name} workspace`],
      ['Save result', 'Draft workflow added to the live workspace list'],
    ],
    [currentPlan.name, form],
  )
  const planLimitReached = currentPlan.workflowLimit !== null && planUsage.workflows.value >= currentPlan.workflowLimit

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

  function resetFlow(nextMode = initialMode, nextTemplate = initialTemplate) {
    setCreatedWorkflow(null)
    setStartMode(nextMode)
    setSelectedTemplateId(nextMode === 'blank' ? '' : nextTemplate.id)
    setForm(getInitialForm(nextMode, nextTemplate))
    setIsSaving(false)
  }

  function navigateToWorkflows() {
    window.history.pushState({}, '', '/automations')
    window.dispatchEvent(new Event('flowforge:navigate'))
    onClose()
  }

  function handleSelectTemplate(template) {
    setStartMode('template')
    setSelectedTemplateId(template.id)
    setForm({
      name: template.title,
      triggerType: template.triggerType,
      actionType: template.actionType,
      category: template.category,
    })
  }

  function handleSelectBlank() {
    setStartMode('blank')
    setSelectedTemplateId('')
    setForm(blankWorkflowDraft())
  }

  async function handleSaveWorkflow() {
    if (!form.name.trim()) {
      pushToast({
        tone: 'warning',
        title: 'Workflow name required',
        description: 'Give the workflow a name before creating it.',
      })
      return
    }

    setIsSaving(true)
    const created = await createWorkflow({
      ...form,
      startMode,
      templateTitle: startMode === 'template' ? selectedTemplate.title : 'blank workflow',
    })
    setIsSaving(false)
    if (!created) {
      return
    }
    setCreatedWorkflow({
      ...created,
      category: form.category,
      triggerType: form.triggerType,
      actionType: form.actionType,
    })
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-slate-950/55"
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
                      New workflow
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
                      Create a new automation workflow
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Start from a proven template or create a blank workflow draft with a trigger and action already defined.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSaving}
                    className="ff-button ff-button-secondary ff-icon-button"
                    aria-label="Close create workflow"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                {createdWorkflow ? (
                  <DemoStatePanel
                    icon={CheckCircle2}
                    eyebrow="Workflow created"
                    title={`${createdWorkflow.name} is ready as a draft`}
                    description={`The new workflow has been added to the live demo workspace, and its first onboarding run is scheduled for ${createdWorkflow.scheduledTimestamp}.`}
                    tone="success"
                    className="mx-auto max-w-3xl"
                    actions={[
                      {
                        label: 'Create another',
                        variant: 'secondary',
                        onClick: () => resetFlow(initialMode, initialTemplate),
                      },
                      {
                        label: 'View workflows',
                        variant: 'primary',
                        onClick: navigateToWorkflows,
                      },
                    ]}
                  />
                ) : (
                  <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
                    <div className="space-y-6">
                      <div className="grid gap-4 md:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => handleSelectTemplate(workflowTemplates[0])}
                          className={`ff-subpanel p-4 text-left transition ${startMode === 'template' ? 'ring-2 ring-slate-300 dark:ring-slate-700' : 'hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                            <Layers3 className="h-4 w-4" />
                          </div>
                          <h3 className="mt-4 text-base font-medium text-slate-950 dark:text-white">Start from a template</h3>
                          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                            Use a prebuilt FlowForge workflow pattern for a realistic starting point.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={handleSelectBlank}
                          className={`ff-subpanel p-4 text-left transition ${startMode === 'blank' ? 'ring-2 ring-slate-300 dark:ring-slate-700' : 'hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                            <FilePlus2 className="h-4 w-4" />
                          </div>
                          <h3 className="mt-4 text-base font-medium text-slate-950 dark:text-white">Start blank</h3>
                          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                            Create a new draft workflow with clean defaults and configure the first trigger and action.
                          </p>
                        </button>
                      </div>

                      {startMode === 'template' ? (
                        <div className="space-y-4">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              Templates
                            </p>
                            <h3 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">
                              Choose a starting workflow
                            </h3>
                          </div>

                          <div className="grid gap-4 lg:grid-cols-3">
                            {workflowTemplates.map((template) => {
                              const isSelected = template.id === selectedTemplateId

                              return (
                                <button
                                  key={template.id}
                                  type="button"
                                  onClick={() => handleSelectTemplate(template)}
                                  className={`ff-subpanel p-4 text-left transition ${isSelected ? 'ring-2 ring-slate-300 dark:ring-slate-700' : 'hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                                      <WandSparkles className="h-4 w-4" />
                                    </div>
                                    {isSelected ? (
                                      <span className="ff-pill">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        Selected
                                      </span>
                                    ) : null}
                                  </div>
                                  <h4 className="mt-4 text-base font-medium text-slate-950 dark:text-white">
                                    {template.title}
                                  </h4>
                                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                    {template.description}
                                  </p>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ) : null}

                      <div className="ff-subpanel p-4 sm:p-5">
                        <div className="grid gap-4 md:grid-cols-2">
                          <label className="block">
                            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              Workflow name
                            </span>
                            <span className="ff-field">
                              <input
                                type="text"
                                value={form.name}
                                onChange={(event) =>
                                  setForm((current) => ({ ...current, name: event.target.value }))
                                }
                                placeholder="Name your workflow"
                              />
                            </span>
                          </label>

                          <label className="block">
                            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              Workflow category
                            </span>
                            <span className="ff-field">
                              <input
                                type="text"
                                value={form.category}
                                onChange={(event) =>
                                  setForm((current) => ({ ...current, category: event.target.value }))
                                }
                                placeholder="Support, Revenue, Finance..."
                              />
                            </span>
                          </label>

                          <label className="block">
                            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              Trigger type
                            </span>
                            <span className="ff-field">
                              <select
                                value={form.triggerType}
                                onChange={(event) =>
                                  setForm((current) => ({ ...current, triggerType: event.target.value }))
                                }
                              >
                                {triggerOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </span>
                          </label>

                          <label className="block">
                            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              Action type
                            </span>
                            <span className="ff-field">
                              <select
                                value={form.actionType}
                                onChange={(event) =>
                                  setForm((current) => ({ ...current, actionType: event.target.value }))
                                }
                              >
                                {actionOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <aside className="space-y-4">
                      <div className="ff-subpanel p-4 sm:p-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                          Workflow summary
                        </p>
                        <h3 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">
                          {form.name || 'Untitled workflow'}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                          {startMode === 'template'
                            ? `Starting from the ${selectedTemplate.title} template with a draft configuration.`
                            : 'Starting from a blank workflow draft with editable trigger and action fields.'}
                        </p>

                        <div className="mt-4 grid gap-3">
                          {summaryItems.map(([label, value]) => (
                            <div key={label} className="ff-panel p-4">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                {label}
                              </p>
                              <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{value}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="ff-subpanel p-4 sm:p-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                            {startMode === 'template' ? <CopyPlus className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-950 dark:text-white">
                              {startMode === 'template' ? 'Template-assisted setup' : 'Blank workflow setup'}
                            </p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                              This flow creates a believable draft record without requiring backend infrastructure.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="ff-subpanel p-4 sm:p-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                          Plan usage
                        </p>
                        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
                          {currentPlan.workflowLimit === null
                            ? `${planUsage.workflows.value} workflow drafts are currently in scope on ${currentPlan.name}.`
                            : `${planUsage.workflows.value} of ${planUsage.workflows.limitLabel} workflow drafts are currently in scope on ${currentPlan.name}.`}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                          {currentPlan.id === 'enterprise'
                            ? 'Enterprise keeps workflow creation open-ended in this demo workspace.'
                            : currentPlan.upgradePrompt}
                        </p>
                      </div>
                    </aside>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {createdWorkflow ? (
                    <>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Draft workflows can be reviewed, tested, and expanded from the workflow list and automation builder.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => resetFlow(initialMode, initialTemplate)}
                          className="ff-button ff-button-secondary"
                        >
                          Create another
                        </button>
                        <button
                          type="button"
                          onClick={navigateToWorkflows}
                          className="ff-button ff-button-primary"
                        >
                          View workflows
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {planLimitReached
                          ? `${currentPlan.name} is at its workflow draft limit. Upgrade the workspace tier to create more.`
                          : 'Workflows are created as drafts so users can review them before publishing.'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={onClose}
                          disabled={isSaving}
                          className="ff-button ff-button-secondary"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveWorkflow}
                          disabled={isSaving || planLimitReached}
                          className="ff-button ff-button-primary disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isSaving ? 'Creating...' : planLimitReached ? 'Upgrade required' : 'Create workflow'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </MotionSection>
          </div>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
