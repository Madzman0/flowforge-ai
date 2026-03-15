import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  CheckCircle2,
  Link2,
  RefreshCw,
  Unplug,
  Zap,
} from 'lucide-react'
import { useDemo } from '../../context/DemoContext'

const MotionArticle = motion.article

const statusStyles = {
  Connected:
    'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  Syncing:
    'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-200',
  'Reconnect Required':
    'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-200',
  Disconnected:
    'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
}

export default function IntegrationsSection() {
  const { currentPlan, integrations, planUsage, syncAllIntegrations, syncIntegration, toggleIntegration } = useDemo()

  return (
    <section className="ff-panel p-5 sm:p-6 lg:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Connected apps
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
            Business tools connected to FlowForge
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Review connection status, reconnect apps, and run a simulated sync across the systems powering your automations.
          </p>
        </div>

        <button
          type="button"
          onClick={syncAllIntegrations}
          className="ff-button ff-button-secondary self-start"
        >
          Manage apps
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="ff-pill">
          {planUsage.integrations.value} / {planUsage.integrations.limitLabel} app connections on {currentPlan.name}
        </span>
        {currentPlan.id !== 'enterprise' ? (
          <span className="ff-pill">Enterprise adds expanded governance and custom connection controls</span>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4 2xl:grid-cols-2">
        {integrations.map((integration) => {
          const isConnected = integration.status === 'Connected'
          const needsReconnect = integration.status === 'Reconnect Required'
          const isBusy = integration.pending

          return (
            <MotionArticle
              key={integration.name}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="ff-subpanel min-w-0 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    {integration.mark}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-950 dark:text-white">{integration.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{integration.category}</p>
                  </div>
                </div>

                <span
                  className={`inline-flex w-fit shrink-0 rounded-full border px-2 py-1 text-[11px] font-medium ${statusStyles[integration.status]}`}
                >
                  {integration.status}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Used for
                  </p>
                  <p className="mt-2 break-words text-sm text-slate-950 dark:text-white">{integration.label}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Last sync
                  </p>
                  <p className="mt-2 inline-flex max-w-full items-center gap-2 break-words text-sm text-slate-600 dark:text-slate-400">
                    {integration.status === 'Syncing' || integration.status === 'Reconnect Required' ? (
                      <RefreshCw className={`h-4 w-4 shrink-0 ${integration.status === 'Syncing' ? 'animate-spin' : ''}`} />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    {integration.lastSync}
                  </p>
                </div>
              </div>

              <div className="ff-panel mt-4 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  Connection state
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-950 dark:text-white">{integration.syncStage}</p>
                  {integration.status === 'Syncing' ? (
                    <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-sky-600 dark:text-sky-300" />
                  ) : (
                    <Zap className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isBusy ? 'Applying integration change...' : 'Demo mode interaction'}
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => syncIntegration(integration.name)}
                    disabled={isBusy || !isConnected}
                    className="ff-button ff-button-secondary disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw className={`h-4 w-4 ${isBusy && isConnected ? 'animate-spin' : ''}`} />
                    Sync now
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleIntegration(integration.name)}
                    disabled={isBusy}
                    className={`ff-button ${isConnected ? 'ff-button-secondary' : 'ff-button-primary'} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {isBusy ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : isConnected ? (
                      <Unplug className="h-4 w-4" />
                    ) : (
                      <Link2 className="h-4 w-4" />
                    )}
                    {isBusy
                      ? 'Syncing...'
                      : needsReconnect
                        ? 'Reconnect'
                        : isConnected
                          ? 'Disconnect'
                          : 'Connect'}
                  </button>
                </div>
              </div>
            </MotionArticle>
          )
        })}
      </div>
    </section>
  )
}
