import {
  AlertTriangle,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  Workflow,
} from 'lucide-react'
import { useState } from 'react'
import { notificationGroups } from '../../data/mockData'
import { useDemo } from '../../context/DemoContext'

const typeConfig = {
  workflow: { icon: Workflow, classes: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' },
  integration: { icon: RefreshCw, classes: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200' },
  billing: { icon: CreditCard, classes: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200' },
  system: { icon: CheckCircle2, classes: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' },
  suggestion: { icon: Bot, classes: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-200' },
}

const statusClasses = {
  Healthy: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Paused: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
  'Needs attention': 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200',
  Resolved: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Advisory: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
  Complete: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Recommended: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-200',
}

export default function NotificationCenter({ isOpen, panelRef, onClose }) {
  const { pushToast } = useDemo()
  const [expandedId, setExpandedId] = useState('')
  const [readItems, setReadItems] = useState({})

  if (!isOpen) {
    return null
  }

  const attentionItems = notificationGroups.flatMap((group) =>
    group.items.filter((item) => item.status === 'Needs attention' || item.status === 'Paused'),
  )
  const unreadAttentionCount = attentionItems.filter(
    (item) => !readItems[`${item.type}-${item.title}`],
  ).length

  return (
    <div
      ref={panelRef}
      className="ff-panel fixed inset-x-3 top-20 z-50 max-h-[70vh] overflow-hidden sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+0.75rem)] sm:w-[min(28rem,calc(100vw-2rem))]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 dark:border-slate-800">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Notifications
          </p>
          <h3 className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">Operational updates</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Workflow alerts, integration issues, billing notices, and AI suggestions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const nextReadItems = {}
            notificationGroups.forEach((group) => {
              group.items.forEach((item) => {
                nextReadItems[`${item.type}-${item.title}`] = true
              })
            })
            setReadItems(nextReadItems)
            pushToast({
              tone: 'success',
              title: 'Inbox cleared',
              description: 'All demo notifications were marked as reviewed.',
            })
            onClose()
          }}
          className="ff-button ff-button-secondary"
        >
          <BriefcaseBusiness className="h-4 w-4" />
          Mark all read
        </button>
      </div>

      <div className="max-h-[calc(70vh-6rem)] overflow-y-auto px-5 py-5">
        <div className="ff-subpanel mb-5 flex items-start gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-950 dark:text-white">{unreadAttentionCount} items need attention</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Stripe retries and finance pause notices are still active.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {notificationGroups.map((group) => (
            <section key={group.title} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {group.title}
                </p>
                <span className="ff-pill">{group.items.length}</span>
              </div>

              <div className="space-y-3">
                {group.items.map((item) => {
                  const config = typeConfig[item.type]
                  const Icon = config.icon
                  const itemId = `${item.type}-${item.title}`
                  const isExpanded = expandedId === itemId
                  const isRead = readItems[itemId]

                  return (
                    <button
                      key={`${group.title}-${item.title}`}
                      type="button"
                      onClick={() => {
                        setExpandedId((current) => (current === itemId ? '' : itemId))
                        setReadItems((current) => ({ ...current, [itemId]: true }))
                        pushToast({
                          tone: item.status === 'Needs attention' ? 'warning' : 'info',
                          title: isExpanded ? 'Notification collapsed' : 'Notification opened',
                          description: isExpanded
                            ? 'The notification preview was closed.'
                            : `Reviewing ${item.title.toLowerCase()} in demo mode.`,
                        })
                      }}
                      className="ff-subpanel w-full p-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-950"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${config.classes}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-medium text-slate-950 dark:text-white">{item.title}</p>
                                {!isRead ? <span className="h-2 w-2 rounded-full bg-sky-500" /> : null}
                                <span
                                  className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${statusClasses[item.status]}`}
                                >
                                  {item.status}
                                </span>
                              </div>
                              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                {item.description}
                              </p>
                              {isExpanded ? (
                                <div className="ff-panel mt-3 p-3">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                    Action preview
                                  </p>
                                  <p className="mt-2 text-sm text-slate-950 dark:text-white">
                                    This notification is acting like an inbox item with full context and recommended follow-up.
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
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
