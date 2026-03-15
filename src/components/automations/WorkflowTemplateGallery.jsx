import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Layers3,
  PanelRightClose,
  PlayCircle,
  Search,
  Sparkles,
} from 'lucide-react'
import DemoStatePanel from '../ui/DemoStatePanel'
import { workflowTemplates } from '../../data/mockData'

const MotionDiv = motion.div
const MotionSection = motion.section

const difficultyClasses = {
  Beginner: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Intermediate: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
  Advanced: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
}

const categories = ['All', ...new Set(workflowTemplates.map((template) => template.category))]

export default function WorkflowTemplateGallery({
  isOpen,
  onClose,
  onPreviewTemplate,
  onUseTemplate,
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(workflowTemplates[0].id)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return workflowTemplates.filter((template) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${template.title} ${template.description} ${template.useCaseTag} ${template.category} ${template.triggerType} ${template.actionType}`
          .toLowerCase()
          .includes(normalizedQuery)
      const matchesCategory = categoryFilter === 'All' || template.category === categoryFilter

      return matchesQuery && matchesCategory
    })
  }, [categoryFilter, query])

  const selectedTemplate = useMemo(() => {
    return filteredTemplates.find((template) => template.id === selectedTemplateId) ?? filteredTemplates[0] ?? null
  }, [filteredTemplates, selectedTemplateId])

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
    if (!selectedTemplate && filteredTemplates[0]) {
      const frameId = window.requestAnimationFrame(() => {
        setSelectedTemplateId(filteredTemplates[0].id)
      })

      return () => window.cancelAnimationFrame(frameId)
    }

    return undefined
  }, [filteredTemplates, selectedTemplate])

  return (
    <AnimatePresence>
      {isOpen ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[92] bg-slate-950/55"
          onClick={onClose}
        >
          <div className="flex min-h-screen items-center justify-center px-4 py-6 sm:px-6">
            <MotionSection
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="ff-panel flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden"
            >
              <div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800 sm:px-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Workflow templates
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
                      Start from proven automation patterns
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Browse realistic workflow templates, inspect the use case, and launch straight into a draft workflow or the builder.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="ff-button ff-button-secondary ff-icon-button"
                    aria-label="Close template gallery"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                <div className="mb-5 grid gap-3 xl:grid-cols-[minmax(0,1fr)_240px_auto] xl:items-center">
                  <label className="ff-field">
                    <Search className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      type="text"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search templates by use case, trigger, or action"
                    />
                  </label>

                  <label className="ff-field">
                    <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category === 'All' ? 'All categories' : category}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <span className="ff-pill">{filteredTemplates.length} templates available</span>
                    {(query || categoryFilter !== 'All') ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('')
                          setCategoryFilter('All')
                        }}
                        className="ff-button ff-button-secondary"
                      >
                        Clear filters
                      </button>
                    ) : null}
                  </div>
                </div>

                {filteredTemplates.length === 0 ? (
                  <DemoStatePanel
                    icon={Layers3}
                    eyebrow="No matches"
                    title="No templates match the current search"
                    description="Try a broader keyword or switch back to all categories to explore more starting points."
                    actions={[
                      {
                        label: 'Clear filters',
                        variant: 'primary',
                        onClick: () => {
                          setQuery('')
                          setCategoryFilter('All')
                        },
                      },
                    ]}
                  />
                ) : (
                  <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_360px]">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {filteredTemplates.map((template) => {
                        const isSelected = template.id === selectedTemplate?.id

                        return (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => setSelectedTemplateId(template.id)}
                            className={`ff-subpanel p-4 text-left transition ${isSelected ? 'ring-2 ring-slate-300 dark:ring-slate-700' : 'hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                                <Layers3 className="h-4 w-4" />
                              </div>
                              {isSelected ? (
                                <span className="ff-pill">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Selected
                                </span>
                              ) : null}
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                              <span className="ff-pill">{template.category}</span>
                              <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${difficultyClasses[template.difficulty]}`}>
                                {template.difficulty}
                              </span>
                            </div>

                            <h3 className="mt-4 text-base font-medium text-slate-950 dark:text-white">
                              {template.title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                              {template.description}
                            </p>
                            <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                              {template.useCaseTag}
                            </p>
                          </button>
                        )
                      })}
                    </div>

                    {selectedTemplate ? (
                      <aside className="space-y-4">
                        <div className="ff-subpanel p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                Template preview
                              </p>
                              <h3 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
                                {selectedTemplate.title}
                              </h3>
                            </div>
                            <Sparkles className="mt-1 h-5 w-5 text-slate-400" />
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <span className="ff-pill">{selectedTemplate.category}</span>
                            <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${difficultyClasses[selectedTemplate.difficulty]}`}>
                              {selectedTemplate.difficulty}
                            </span>
                            <span className="ff-pill">{selectedTemplate.useCaseTag}</span>
                          </div>

                          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                            {selectedTemplate.description}
                          </p>

                          <div className="mt-4 grid gap-3">
                            <div className="ff-panel p-4">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                Trigger
                              </p>
                              <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
                                {selectedTemplate.triggerType}
                              </p>
                            </div>
                            <div className="ff-panel p-4">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                Action
                              </p>
                              <p className="mt-2 text-sm font-medium text-slate-950 dark:text-white">
                                {selectedTemplate.actionType}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="ff-subpanel p-4 sm:p-5">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                            What this template does
                          </p>
                          <div className="mt-4 space-y-3">
                            {selectedTemplate.preview.map((step, index) => (
                              <div key={step} className="ff-panel flex gap-3 p-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                                  {index + 1}
                                </div>
                                <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </aside>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Templates help first-time users understand how FlowForge workflows are structured before they build their own.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => selectedTemplate && onPreviewTemplate(selectedTemplate)}
                      disabled={!selectedTemplate}
                      className="ff-button ff-button-secondary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Preview in builder
                    </button>
                    <button
                      type="button"
                      onClick={() => selectedTemplate && onUseTemplate(selectedTemplate)}
                      disabled={!selectedTemplate}
                      className="ff-button ff-button-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Use template
                      <ArrowRight className="h-4 w-4" />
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
