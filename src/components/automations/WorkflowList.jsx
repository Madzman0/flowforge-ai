import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  Eye,
  History,
  LoaderCircle,
  PauseCircle,
  PencilLine,
  PlayCircle,
  Search,
  WandSparkles,
} from 'lucide-react'
import WorkflowEditorModal from './WorkflowEditorModal'
import WorkflowDetailsDrawer from './WorkflowDetailsDrawer'
import DemoStatePanel from '../ui/DemoStatePanel'
import { useDemo } from '../../context/DemoContext'

const MotionArticle = motion.article
const MotionButton = motion.button
const MotionDiv = motion.div

const statusClasses = {
  Active: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-200',
  Paused: 'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-200',
  Draft: 'bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  Failed: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-200',
}

const healthClasses = {
  Healthy: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-200',
  Scaling: 'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-200',
  Monitoring: 'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-200',
  Drafting: 'bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
}

export default function WorkflowList({ requestedWorkflow = null, onOpenRunHistory }) {
  const {
    filteredWorkflows,
    openTestRunResults,
    pushToast,
    runWorkflowTest,
    setIntegrationGroupFilter,
    setWorkflowStatus,
    setWorkflowCategoryFilter,
    setWorkflowStatusFilter,
    workflowCategories,
    workflowDetails,
    workflowFilters,
  } = useDemo()
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null)
  const [editingWorkflowId, setEditingWorkflowId] = useState(null)

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const visibleWorkflows = filteredWorkflows
    .filter((workflow) => {
      const matchesSearch =
        normalizedQuery.length === 0 || workflow.name.toLowerCase().includes(normalizedQuery)
      return matchesSearch
    })
    .sort((left, right) => {
      if (sortBy === 'success') {
        return right.successRateValue - left.successRateValue
      }

      return left.lastRunMinutes - right.lastRunMinutes
    })

  const selectedWorkflow =
    visibleWorkflows.find((workflow) => workflow.id === selectedWorkflowId) ?? null

  const selectedWorkflowDetails = selectedWorkflow ? workflowDetails[selectedWorkflow.id] ?? null : null
  const editingWorkflow =
    filteredWorkflows.find((workflow) => workflow.id === editingWorkflowId) ??
    (selectedWorkflow?.id === editingWorkflowId ? selectedWorkflow : null)
  const editingWorkflowDetails = editingWorkflow ? workflowDetails[editingWorkflow.id] ?? null : null

  useEffect(() => {
    if (!requestedWorkflow?.workflowId) {
      return
    }

    const frameId = window.requestAnimationFrame(() => {
      setSelectedWorkflowId(requestedWorkflow.workflowId)
      document.getElementById('dashboard-workflows')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [requestedWorkflow])

  function openWorkflow(workflowId) {
    setSelectedWorkflowId(workflowId)
  }

  function openEditor(workflowId) {
    setEditingWorkflowId(workflowId)
  }

  return (
    <>
      <section className="ff-panel p-5 sm:p-6 lg:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Workflows
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              Automations running across your business
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Open a workflow to inspect its trigger, connected apps, recent logs, and operational performance.
            </p>
            {selectedWorkflow ? <span className="ff-pill mt-4">Viewing {selectedWorkflow.name}</span> : null}
          </div>

          <MotionButton
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              window.history.pushState({}, '', '/templates')
              window.dispatchEvent(new Event('flowforge:navigate'))
              document.getElementById('dashboard-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              pushToast({
                tone: 'info',
                title: 'Template library opened',
                description: 'The builder area is acting as the reusable workflow template gallery in demo mode.',
              })
            }}
            className="ff-button ff-button-secondary self-start"
          >
            Open library
            <ArrowUpRight className="h-4 w-4" />
          </MotionButton>
        </div>

        <div className="ff-subpanel mt-6 grid gap-3 p-4 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-center">
          <label className="ff-field">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search workflows by name"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWorkflowStatusFilter('All')}
              className={`ff-button ${
                workflowFilters.status === 'All' &&
                workflowFilters.category === 'All' &&
                workflowFilters.integrationGroup === 'All'
                  ? 'ff-button-primary'
                  : 'ff-button-secondary'
              }`}
            >
              All workflows
            </button>
            {workflowFilters.status !== 'All' ? (
              <button
                type="button"
                onClick={() => setWorkflowStatusFilter('All')}
                className="ff-button ff-button-secondary"
              >
                Status: {workflowFilters.status}
              </button>
            ) : null}
            {workflowFilters.integrationGroup !== 'All' ? (
              <button
                type="button"
                onClick={() => setIntegrationGroupFilter('All')}
                className="ff-button ff-button-secondary"
              >
                Apps: {workflowFilters.integrationGroup}
              </button>
            ) : null}
            <label className="ff-field min-w-[180px]">
              <select
                value={workflowFilters.category}
                onChange={(event) => setWorkflowCategoryFilter(event.target.value)}
              >
                {workflowCategories.map((category) => (
                  <option key={category} value={category}>
                    {category === 'All' ? 'All categories' : category}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="ff-field">
            <ArrowDownUp className="h-4 w-4 shrink-0 text-slate-400" />
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="recent">Most recent</option>
              <option value="success">Highest success rate</option>
            </select>
          </label>
        </div>

        <div className="mt-6 space-y-4">
          {visibleWorkflows.length === 0 ? (
            <DemoStatePanel
              icon={Search}
              title="No workflows match the current filters"
              description="Adjust the search, pick a different status, or switch the workflow category or app group."
            />
          ) : null}

          {visibleWorkflows.map((workflow) => {
            const isSelected = workflow.id === selectedWorkflowId
            const isProcessing = workflow.testState === 'processing'

            return (
              <MotionArticle
                key={workflow.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => openWorkflow(workflow.id)}
                className={`cursor-pointer rounded-2xl border p-5 ${isSelected ? 'border-slate-400 bg-slate-50 dark:border-slate-700 dark:bg-slate-950' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}
                aria-expanded={isSelected}
              >
                <div className="flex flex-col gap-4">
                  <AnimatePresence>
                    {workflow.testState !== 'idle' ? (
                      <MotionDiv
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className={`rounded-xl border px-3 py-3 text-sm ${
                          workflow.testState === 'processing'
                            ? 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200'
                            : workflow.testState === 'warning'
                              ? 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200'
                            : workflow.testState === 'success'
                              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                              : 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-medium">
                            {workflow.testState === 'processing'
                              ? workflow.executionStage
                              : workflow.testState === 'warning'
                                ? 'Most recent test run needs review.'
                              : workflow.testState === 'success'
                                ? 'Most recent test run passed.'
                                : 'Most recent test run failed.'}
                          </p>
                          <span className="text-xs font-semibold">
                            {workflow.testState === 'processing' ? `${workflow.executionProgress}%` : 'Complete'}
                          </span>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/50 dark:bg-slate-950/40">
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
                            style={{ width: `${workflow.testState === 'idle' ? 0 : workflow.executionProgress}%` }}
                          />
                        </div>
                      </MotionDiv>
                    ) : null}
                  </AnimatePresence>

                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                          <WandSparkles className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-base font-medium text-slate-950 dark:text-white">
                              {workflow.name}
                            </p>
                            <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${statusClasses[workflow.status]}`}>
                              {workflow.status}
                            </span>
                            <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${healthClasses[workflow.health]}`}>
                              {workflow.health}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                            {workflow.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <MotionButton
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={(event) => {
                          event.stopPropagation()
                          runWorkflowTest(workflow.id)
                        }}
                        className="ff-button ff-button-secondary"
                        disabled={isProcessing}
                      >
                        {isProcessing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
                        Run test
                      </MotionButton>

                      <MotionButton
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={(event) => {
                          event.stopPropagation()
                          onOpenRunHistory?.(workflow.id)
                        }}
                        className="ff-button ff-button-secondary"
                      >
                        <History className="h-4 w-4" />
                        Run history
                      </MotionButton>

                      {workflowDetails[workflow.id]?.latestTestRun ? (
                        <MotionButton
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={(event) => {
                            event.stopPropagation()
                            openTestRunResults(workflow.id)
                          }}
                          className="ff-button ff-button-secondary"
                        >
                          <Eye className="h-4 w-4" />
                          Results
                        </MotionButton>
                      ) : null}

                      <MotionButton
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={(event) => {
                          event.stopPropagation()
                          openEditor(workflow.id)
                        }}
                        className="ff-button ff-button-secondary"
                      >
                        <PencilLine className="h-4 w-4" />
                        Edit
                      </MotionButton>

                      <MotionButton
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={(event) => {
                          event.stopPropagation()
                          openWorkflow(workflow.id)
                        }}
                        className="ff-button ff-button-secondary ff-icon-button"
                        aria-label={`Open ${workflow.name}`}
                      >
                        {workflow.status === 'Paused' ? (
                          <PauseCircle className="h-4 w-4" />
                        ) : (
                          <PlayCircle className="h-4 w-4" />
                        )}
                      </MotionButton>
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    <div className="ff-subpanel p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        Success rate
                      </p>
                      <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">
                        {workflow.successRate}
                      </p>
                    </div>
                    <div className="ff-subpanel p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        Owner
                      </p>
                      <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{workflow.owner}</p>
                      {workflow.collaborators?.length ? (
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          With {workflow.collaborators.join(', ')}
                        </p>
                      ) : null}
                    </div>
                    <div className="ff-subpanel p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        Last run
                      </p>
                      <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{workflow.lastRun}</p>
                    </div>
                    <div className="ff-subpanel p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        Apps
                      </p>
                      <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{workflow.channel}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['Active', 'Paused', 'Draft'].map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setWorkflowStatus(workflow.id, status)
                        }}
                        className={`ff-button ${workflow.status === status ? 'ff-button-primary' : 'ff-button-secondary'}`}
                      >
                        {status}
                      </button>
                    ))}

                    <MotionButton
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={(event) => {
                        event.stopPropagation()
                        openWorkflow(workflow.id)
                      }}
                      className={`ff-button ${isSelected ? 'ff-button-primary' : 'ff-button-secondary'} self-start`}
                    >
                      {isSelected ? 'Viewing details' : 'View details'}
                      <ArrowRight className="h-4 w-4" />
                    </MotionButton>
                  </div>
                </div>
              </MotionArticle>
            )
          })}
        </div>
      </section>

      <WorkflowDetailsDrawer
        isOpen={selectedWorkflow !== null}
        workflow={selectedWorkflow}
        details={selectedWorkflowDetails}
        onOpenEditor={openEditor}
        onOpenRunHistory={onOpenRunHistory}
        onOpenTestResults={openTestRunResults}
        onRunTest={runWorkflowTest}
        onStatusChange={setWorkflowStatus}
        onClose={() => setSelectedWorkflowId(null)}
      />

      <WorkflowEditorModal
        key={`workflow-editor-${editingWorkflow?.id ?? 'closed'}`}
        isOpen={editingWorkflow !== null}
        workflow={editingWorkflow}
        details={editingWorkflowDetails}
        onClose={() => setEditingWorkflowId(null)}
      />
    </>
  )
}
