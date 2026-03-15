import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import DemoStatePanel from '../ui/DemoStatePanel'
import { useDemo } from '../../context/DemoContext'
import { useTheme } from '../../context/ThemeContext'

function ChartTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div
      className={`rounded-xl border px-3 py-2 text-sm shadow-sm ${isDark ? 'border-slate-800 bg-slate-950 text-slate-200' : 'border-slate-200 bg-white text-slate-700'}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <div className="mt-2 space-y-1">
        <p className="flex items-center justify-between gap-4">
          <span>Executions</span>
          <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-950'}`}>{payload[0].value}k</span>
        </p>
        <p className="flex items-center justify-between gap-4">
          <span>Accuracy</span>
          <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-950'}`}>{payload[1].value}%</span>
        </p>
      </div>
    </div>
  )
}

export default function PerformanceChart() {
  const { isDark } = useTheme()
  const {
    analyticsLoading,
    analyticsRange,
    derivedPerformanceData,
    filteredIntegrations,
    workflowFilters,
  } = useDemo()
  const [isCompact, setIsCompact] = useState(() => window.innerWidth < 640)

  useEffect(() => {
    function handleResize() {
      setIsCompact(window.innerWidth < 640)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const totalExecutions = derivedPerformanceData.reduce((sum, item) => sum + item.executions, 0)
  const averageAccuracy = derivedPerformanceData.length
    ? derivedPerformanceData.reduce((sum, item) => sum + item.accuracy, 0) / derivedPerformanceData.length
    : 0
  const peakDay = derivedPerformanceData.length
    ? derivedPerformanceData.reduce((currentPeak, item) =>
        item.executions > currentPeak.executions ? item : currentPeak,
      )
    : null
  const connectedIntegrations = filteredIntegrations.filter((integration) => integration.status === 'Connected').length
  const syncingIntegrations = filteredIntegrations.filter((integration) => integration.status === 'Syncing').length
  const appScopeLabel =
    workflowFilters.integrationGroup === 'All' ? 'All app groups' : workflowFilters.integrationGroup

  const tickColor = isDark ? '#94a3b8' : '#64748b'
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.18)'

  return (
    <section className="ff-panel overflow-hidden p-5 sm:p-6 lg:p-7">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Performance
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              Workflow volume and AI quality
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Track automated workload and model quality for the workflows currently in view.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="ff-pill">
              {workflowFilters.status === 'All' ? 'All statuses' : workflowFilters.status}
            </span>
            <span className="ff-pill">{appScopeLabel}</span>
            <span className="ff-pill">
              {workflowFilters.category === 'All' ? 'All categories' : workflowFilters.category}
            </span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Weekly volume
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{totalExecutions}k</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Visible workflows for the selected range</p>
          </div>
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Peak throughput
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {peakDay ? `${peakDay.executions}k` : '0k'}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {peakDay ? `${peakDay.label} handled the highest load` : 'No workflow volume for this filter set'}
            </p>
          </div>
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Average quality
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {averageAccuracy.toFixed(1)}%
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Human QA approved responses</p>
          </div>
          <div className="ff-subpanel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              App coverage
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {filteredIntegrations.length === 0 ? '0' : `${connectedIntegrations}/${filteredIntegrations.length}`}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {filteredIntegrations.length === 0
                ? 'No connected systems match this app group.'
                : syncingIntegrations > 0
                  ? `${appScopeLabel} has ${syncingIntegrations} app${syncingIntegrations === 1 ? '' : 's'} syncing now.`
                  : `${appScopeLabel} is supporting the current analytics scope.`}
            </p>
          </div>
        </div>

        <div className="ff-subpanel relative overflow-hidden">
          {analyticsLoading ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 text-sm font-medium text-slate-600 dark:bg-slate-950/70 dark:text-slate-300">
              Updating analytics...
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:px-5">
            <div className="flex items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                Executions
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                Accuracy
              </span>
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              {analyticsRange === '30d' ? 'Last 30 days' : analyticsRange === 'realtime' ? 'Realtime' : 'Last 7 days'}
            </p>
          </div>

          <div className="h-[260px] p-2 sm:h-[340px] sm:p-4 lg:h-[380px] lg:p-5">
            {derivedPerformanceData.length === 0 ? (
              <div className="flex h-full items-center justify-center px-6 text-center">
                <DemoStatePanel
                  title="No analytics for the current filters"
                  description="Switch to a different workflow status, category, or app group to restore chart activity."
                  className="w-full max-w-xl"
                />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={derivedPerformanceData}
                  margin={{ top: 18, right: isCompact ? 0 : 4, left: isCompact ? -12 : 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="executionsGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#0f172a" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#0f172a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis
                    yAxisId="left"
                    hide={isCompact}
                    tick={{ fill: tickColor, fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                    tickFormatter={(value) => `${value}k`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[90, 100]}
                    hide={isCompact}
                    tick={{ fill: tickColor, fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    width={34}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip content={<ChartTooltip isDark={isDark} />} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="executions"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    fill="url(#executionsGradient)"
                    activeDot={{ r: 4, fill: '#0f172a' }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#475569"
                    strokeWidth={2.25}
                    dot={false}
                    activeDot={{ r: 4, fill: '#475569' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
