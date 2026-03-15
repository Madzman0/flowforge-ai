import { useEffect, useState } from 'react'
import { AlertTriangle, Bot, FileOutput, PlusCircle, Sparkles, Workflow } from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const activityIcons = {
  completed: Workflow,
  created: PlusCircle,
  failed: AlertTriangle,
  warning: AlertTriangle,
  generated: Sparkles,
  exported: FileOutput,
  updated: Bot,
}

const activityClasses = {
  completed: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  created: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
  failed: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
  warning: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
  generated: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-200',
  exported: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
  updated: 'border-slate-400/20 bg-slate-400/10 text-slate-700 dark:text-slate-200',
}

export default function RecentActivity() {
  const { pushToast, recentActivity } = useDemo()
  const totalEvents = recentActivity.reduce((count, group) => count + group.items.length, 0)
  const [itemsPerGroup, setItemsPerGroup] = useState(() => (window.innerWidth < 640 ? 1 : 2))
  const [expandedItemId, setExpandedItemId] = useState('')

  useEffect(() => {
    function handleResize() {
      setItemsPerGroup(window.innerWidth < 640 ? 1 : 2)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <section className="ff-panel p-5 sm:p-6 lg:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Activity
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
            Recent automation activity
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Review completions, sync issues, AI-generated work, and exported results in one timeline.
          </p>
        </div>
        <span className="ff-pill">{totalEvents} events</span>
      </div>

      <div className="mt-6 space-y-6">
        {recentActivity.map((group) => (
          <section key={group.group} className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {group.group}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{group.summary}</p>
              </div>
              <span className="ff-pill">{group.items.length} items</span>
            </div>

            <div className="space-y-4">
              {Object.entries(
                group.items.slice(0, itemsPerGroup).reduce((actors, item) => {
                  const key = item.actorName ?? 'Workspace system'
                  actors[key] = [...(actors[key] ?? []), item]
                  return actors
                }, {}),
              ).map(([actorName, items]) => (
                <div key={`${group.group}-${actorName}`} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="ff-avatar h-9 w-9 text-xs">
                      {actorName
                        .split(' ')
                        .map((part) => part.charAt(0))
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-950 dark:text-white">{actorName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Team activity</p>
                    </div>
                  </div>

                  {items.map((item) => {
                    const Icon = activityIcons[item.type] || Bot
                    const badgeClass = activityClasses[item.type]
                    const itemId = `${group.group}-${item.title}-${item.time}`
                    const isExpanded = expandedItemId === itemId

                    return (
                      <button
                        key={itemId}
                        type="button"
                        onClick={() => {
                          setExpandedItemId((current) => (current === itemId ? '' : itemId))
                          pushToast({
                            tone: item.type === 'failed' || item.type === 'warning' ? 'warning' : 'info',
                            title: isExpanded ? 'Activity collapsed' : item.tag,
                            description: isExpanded
                              ? 'Event details were hidden.'
                              : `Opened details for ${item.workflow}.`,
                          })
                        }}
                        className="ff-subpanel w-full p-4 text-left transition hover:bg-slate-100 dark:hover:bg-slate-900"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${badgeClass}`}>
                            <Icon className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-medium text-slate-950 dark:text-white">{item.title}</p>
                                  <span className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${badgeClass}`}>
                                    {item.tag}
                                  </span>
                                </div>
                                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                  {item.description}
                                </p>
                                <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                  {item.workflow} · by {item.actorName ?? 'Workspace system'}
                                </p>
                                {isExpanded ? (
                                  <div className="ff-panel mt-3 p-3">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                      Event detail
                                    </p>
                                    <p className="mt-2 text-sm text-slate-950 dark:text-white">
                                      Demo inspection is showing the full event context for this workflow activity.
                                    </p>
                                  </div>
                                ) : null}
                              </div>
                              <span className="ff-pill shrink-0">{item.time}</span>
                            </div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
