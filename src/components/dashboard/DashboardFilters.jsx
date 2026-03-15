import { motion } from 'framer-motion'
import { Clock3, Layers3, ListFilter, RotateCcw, PlugZap } from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const MotionSection = motion.section

export default function DashboardFilters() {
  const {
    analyticsRange,
    filteredIntegrations,
    filteredWorkflows,
    integrationGroups,
    workflowCategories,
    workflowFilters,
    resetDashboardFilters,
    setAnalyticsRange,
    setIntegrationGroupFilter,
    setWorkflowCategoryFilter,
    setWorkflowStatusFilter,
  } = useDemo()

  const hasCustomFilters =
    analyticsRange !== '7d' ||
    workflowFilters.status !== 'All' ||
    workflowFilters.category !== 'All' ||
    workflowFilters.integrationGroup !== 'All'

  return (
    <MotionSection
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="ff-panel p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Dashboard filters
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
            Focus the dashboard by time, workflow state, and app stack
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Filter analytics and operational views together so charts, KPI cards, and workflow results stay aligned.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start xl:self-auto">
          <span className="ff-pill">{filteredWorkflows.length} workflows in view</span>
          <span className="ff-pill">{filteredIntegrations.length} apps in scope</span>
          {hasCustomFilters ? (
            <button type="button" onClick={resetDashboardFilters} className="ff-button ff-button-secondary">
              <RotateCcw className="h-4 w-4" />
              Reset filters
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_260px_260px]">
        <div className="ff-subpanel p-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            <Clock3 className="h-3.5 w-3.5" />
            Time range
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { id: 'realtime', label: 'Realtime' },
              { id: '7d', label: '7 days' },
              { id: '30d', label: '30 days' },
            ].map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setAnalyticsRange(filter.id)}
                className={`ff-button ${analyticsRange === filter.id ? 'ff-button-primary' : 'ff-button-secondary'}`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ff-subpanel p-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            <ListFilter className="h-3.5 w-3.5" />
            Workflow status
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {['All', 'Active', 'Paused', 'Draft'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setWorkflowStatusFilter(status)}
                className={`ff-button ${workflowFilters.status === status ? 'ff-button-primary' : 'ff-button-secondary'}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="ff-subpanel p-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            <PlugZap className="h-3.5 w-3.5" />
            Integration group
          </div>
          <label className="ff-field mt-3">
            <select
              value={workflowFilters.integrationGroup}
              onChange={(event) => setIntegrationGroupFilter(event.target.value)}
            >
              {integrationGroups.map((group) => (
                <option key={group} value={group}>
                  {group === 'All' ? 'All app groups' : group}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="ff-subpanel p-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            <Layers3 className="h-3.5 w-3.5" />
            Workflow category
          </div>
          <label className="ff-field mt-3">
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
      </div>
    </MotionSection>
  )
}
