import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCheck,
  Clock3,
  DiamondMinus,
  PencilLine,
  Plus,
  Save,
  Webhook,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const MotionSection = motion.section
const MotionDiv = motion.div

const stepConfig = {
  trigger: { icon: Webhook, label: 'Trigger' },
  ai: { icon: Bot, label: 'AI Process' },
  condition: { icon: DiamondMinus, label: 'Condition' },
  action: { icon: CheckCheck, label: 'Action' },
}

function BuilderStepEditor({ selectedStep, onApplyChanges }) {
  const [draftStep, setDraftStep] = useState(() => ({
    subtitle: selectedStep.subtitle,
    description: selectedStep.description,
    detail: selectedStep.detail,
  }))

  const hasUnsavedStepChanges =
    draftStep.subtitle !== selectedStep.subtitle ||
    draftStep.description !== selectedStep.description ||
    draftStep.detail !== selectedStep.detail

  function handleStepDraftChange(field, value) {
    setDraftStep((current) => ({
      ...current,
      [field]: value,
    }))
  }

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.18 }}
      className="mt-4 space-y-3"
    >
      <label className="block">
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Step name
        </span>
        <span className="ff-field">
          <input
            type="text"
            value={draftStep.subtitle}
            onChange={(event) => handleStepDraftChange('subtitle', event.target.value)}
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Description
        </span>
        <span className="ff-field ff-field-multiline">
          <textarea
            rows="3"
            value={draftStep.description}
            onChange={(event) => handleStepDraftChange('description', event.target.value)}
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Configuration
        </span>
        <span className="ff-field">
          <input
            type="text"
            value={draftStep.detail}
            onChange={(event) => handleStepDraftChange('detail', event.target.value)}
          />
        </span>
      </label>

      <div className="ff-panel p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Preview
        </p>
        <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
          {draftStep.subtitle}
        </p>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {draftStep.description}
        </p>
        <p className="mt-3 text-sm text-slate-950 dark:text-white">{draftStep.detail}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onApplyChanges(draftStep)}
          disabled={!hasUnsavedStepChanges}
          className="ff-button ff-button-primary"
        >
          <PencilLine className="h-4 w-4" />
          Apply step changes
        </button>
        <button
          type="button"
          onClick={() =>
            setDraftStep({
              subtitle: selectedStep.subtitle,
              description: selectedStep.description,
              detail: selectedStep.detail,
            })
          }
          disabled={!hasUnsavedStepChanges}
          className="ff-button ff-button-secondary"
        >
          Reset
        </button>
      </div>
    </MotionDiv>
  )
}

export default function AutomationBuilder() {
  const {
    addBuilderStep,
    builder,
    moveSelectedBuilderStep,
    saveBuilderWorkflow,
    selectBuilderStep,
    updateBuilderStep,
  } = useDemo()
  const selectedStep =
    builder.steps.find((step) => step.id === builder.selectedStepId) ?? builder.steps[0]

  return (
    <MotionSection
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.25 }}
      className="ff-panel p-5 sm:p-6 lg:p-7"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Workflow builder
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white sm:text-3xl">
              Build and review automation logic
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Define the trigger, AI reasoning, conditions, and final actions that power a workflow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="ff-pill">{builder.name}</span>
            <button type="button" onClick={addBuilderStep} className="ff-button ff-button-secondary">
              <Plus className="h-4 w-4" />
              Add step
            </button>
            <button
              type="button"
              onClick={saveBuilderWorkflow}
              className="ff-button ff-button-primary"
            >
              <Save className="h-4 w-4" />
              {builder.saveState === 'saving'
                ? 'Saving...'
                : builder.saveState === 'saved'
                  ? 'Saved'
                  : 'Save workflow'}
            </button>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_300px]">
          <div className="ff-subpanel min-w-0 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ff-pill">{builder.status}</span>
                <span className="ff-pill">{builder.triggerSource}</span>
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Example automation</span>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
              {builder.steps.map((step, index) => {
                const config = stepConfig[step.type]
                const Icon = config.icon
                const isLast = index === builder.steps.length - 1
                const isSelected = step.id === builder.selectedStepId

                return (
                  <div key={step.id} className="relative">
                    <article
                      className={`h-full cursor-pointer p-4 ${isSelected ? 'ff-panel ring-2 ring-slate-300 dark:ring-slate-700' : 'ff-panel'}`}
                      onClick={() => selectBuilderStep(step.id)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="ff-pill">Step {index + 1}</span>
                      </div>

                      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        {config.label}
                      </p>
                      <h3 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{step.subtitle}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        {step.description}
                      </p>

                      <div className="ff-subpanel mt-4 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                          Detail
                        </p>
                        <p className="mt-2 text-sm text-slate-950 dark:text-white">{step.detail}</p>
                      </div>

                      {isSelected ? (
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                          <span className="inline-flex items-center gap-2">
                            <PencilLine className="h-3.5 w-3.5" />
                            Step details open
                          </span>
                          <span>Editable in panel</span>
                        </div>
                      ) : null}
                    </article>

                    {!isLast ? (
                      <div className="pointer-events-none absolute left-1/2 top-full hidden h-4 w-px -translate-x-1/2 bg-slate-300 dark:bg-slate-700 lg:block 2xl:hidden" />
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="ff-subpanel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Summary
              </p>
              <h3 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">Workflow details</h3>

              <div className="mt-4 grid gap-3">
                <div className="ff-panel p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Total steps
                  </p>
                  <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{builder.steps.length}</p>
                </div>
                <div className="ff-panel p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Estimated run time
                  </p>
                  <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{builder.estimatedRuntime}</p>
                </div>
                <div className="ff-panel p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Last updated
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">{builder.lastUpdated}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => moveSelectedBuilderStep('left')}
                  className="ff-button ff-button-secondary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Move up
                </button>
                <button
                  type="button"
                  onClick={() => moveSelectedBuilderStep('right')}
                  className="ff-button ff-button-secondary"
                >
                  Move down
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="ff-subpanel p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Step details
                  </p>
                  <h3 className="mt-2 text-lg font-medium text-slate-950 dark:text-white">
                    {selectedStep.subtitle}
                  </h3>
                </div>
                <span className="ff-pill">{stepConfig[selectedStep.type].label}</span>
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Select any block to inspect and simulate edits for this workflow step.
              </p>

              <AnimatePresence mode="wait">
                <BuilderStepEditor
                  key={selectedStep.id}
                  selectedStep={selectedStep}
                  onApplyChanges={(draftStep) => updateBuilderStep(selectedStep.id, draftStep)}
                />
              </AnimatePresence>
            </div>

            <div className="ff-subpanel p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  <Clock3 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-950 dark:text-white">Performance profile</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Key metrics for this workflow.</p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {builder.metrics.map((metric) => (
                  <div key={metric.label} className="ff-panel p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-lg font-medium text-slate-950 dark:text-white">{metric.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </MotionSection>
  )
}
