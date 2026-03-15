import { createElement, useState } from 'react'
import {
  BellRing,
  Building2,
  Copy,
  Globe,
  KeyRound,
  LockKeyhole,
  MailCheck,
  ShieldCheck,
  Smartphone,
  UserPlus,
  UserRound,
  Webhook,
} from 'lucide-react'
import { useEffect } from 'react'
import AppShell from '../components/layout/AppShell'
import SubscriptionOverview from '../components/billing/SubscriptionOverview'
import { useDemo } from '../context/DemoContext'

function SettingsCard({ eyebrow, title, description, children }) {
  return (
    <section className="ff-panel p-5 sm:p-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function ToggleRow({ icon: Icon, label, description, enabled, onToggle }) {
  return (
    <div className="ff-subpanel flex items-start justify-between gap-4 p-4">
      <div className="flex gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {createElement(Icon, { className: 'h-4 w-4' })}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-950 dark:text-white">{label}</p>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        className={`relative inline-flex h-7 w-12 shrink-0 rounded-full border transition ${
          enabled
            ? 'border-slate-400 bg-slate-900 dark:border-slate-600 dark:bg-slate-100'
            : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-800'
        }`}
        aria-label={`${enabled ? 'Disable' : 'Enable'} ${label}`}
        aria-pressed={enabled}
      >
        <span
          className={`absolute top-0.5 h-[1.375rem] w-[1.375rem] rounded-full bg-white transition dark:bg-slate-950 ${
            enabled ? 'left-[1.35rem] dark:bg-slate-900' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  )
}

export default function Settings({ onOpenCommandPalette, onOpenAssistant }) {
  const [copiedKey, setCopiedKey] = useState('')
  const [isInvitePanelOpen, setIsInvitePanelOpen] = useState(false)
  const [invitedEmail, setInvitedEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Builder')
  const [rotatingKey, setRotatingKey] = useState('')
  const { currentPlan, inviteWorkspaceMember, pushToast, saveSettings, settings, teamMembers } = useDemo()
  const [preferences, setPreferences] = useState(settings)
  const [isSaving, setIsSaving] = useState(false)
  const [apiKeys, setApiKeys] = useState([
    { name: 'Production orchestrator', key: 'ff_live_x9sd...4K2p', scope: 'Read/Write workflows' },
    { name: 'Analytics export service', key: 'ff_srv_u72f...8L0m', scope: 'Read-only analytics' },
  ])

  const roleCards = [
    {
      icon: UserRound,
      role: 'Admin',
      detail: 'Can manage billing, API keys, security posture, and workflow publishing.',
    },
    {
      icon: ShieldCheck,
      role: 'Builder',
      detail: 'Can edit automations, configure logic, and run workflow tests before publishing.',
    },
    {
      icon: BellRing,
      role: 'Analyst',
      detail: 'Can monitor dashboards, review run history, and inspect activity trends without publish access.',
    },
  ]

  useEffect(() => {
    setPreferences(settings)
  }, [settings])

  function togglePreference(key) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
  }

  async function handleCopyKey(key) {
    if (!navigator?.clipboard) {
      return
    }

    try {
      await navigator.clipboard.writeText(key)
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? '' : current))
      }, 1800)
    } catch {
      setCopiedKey('')
    }
  }

  async function handleSaveSettings() {
    setIsSaving(true)
    await saveSettings(preferences)
    setIsSaving(false)
  }

  async function handleInviteMember() {
    const invitedMember = await inviteWorkspaceMember(invitedEmail, inviteRole)
    if (!invitedMember) {
      return
    }
    setInvitedEmail('')
    setInviteRole('Builder')
    setIsInvitePanelOpen(false)
  }

  function handleRotateKey(name) {
    setRotatingKey(name)

    window.setTimeout(() => {
      setApiKeys((current) =>
        current.map((item) =>
          item.name === name
            ? {
                ...item,
                key: `ff_${item.name === 'Production orchestrator' ? 'live' : 'srv'}_${Math.random().toString(36).slice(2, 6)}...${Math.random().toString(36).slice(2, 6)}`,
              }
            : item,
        ),
      )
      setRotatingKey('')
      pushToast({
        tone: 'success',
        title: 'API key rotated',
        description: `${name} received a fresh demo credential.`,
      })
    }, 850)
  }

  return (
    <AppShell
      onOpenAssistant={onOpenAssistant}
      onOpenCommandPalette={onOpenCommandPalette}
      contentClassName="mt-8 flex-1 space-y-8"
      topbar={{
        badgeLabel: 'Security settings',
        title: 'Settings',
        description: 'Configure workspace identity, notifications, security policies, and API access across FlowForge AI.',
        searchPlaceholder: 'Search settings, team roles, policies, or API keys',
        actionLabel: 'Invite member',
        onAction: () => setIsInvitePanelOpen((open) => !open),
      }}
    >
      {isInvitePanelOpen ? (
                <section className="ff-panel p-5 sm:p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                        Team access
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
                        Invite a teammate to the workspace
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        Simulate sending an invite to another operator, reviewer, or workspace admin.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="ff-field min-w-[280px]">
                        <input
                          type="email"
                          value={invitedEmail}
                          onChange={(event) => setInvitedEmail(event.target.value)}
                          placeholder="teammate@company.com"
                        />
                      </label>
                      <label className="ff-field min-w-[160px]">
                        <select value={inviteRole} onChange={(event) => setInviteRole(event.target.value)}>
                          {['Admin', 'Builder', 'Analyst'].map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button type="button" onClick={handleInviteMember} className="ff-button ff-button-primary">
                        Send invite
                      </button>
                    </div>
                  </div>
                </section>
      ) : null}

      <section id="settings-overview" className="ff-panel p-5 sm:p-6 lg:p-8">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Workspace overview
                    </p>
                    <h1 className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white sm:text-4xl">
                      Operational controls for people, security, and platform access
                    </h1>
                    <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Manage access, security defaults, and operational settings from a single control surface.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      ['Workspace', 'FlowForge Studio'],
                      ['Plan', currentPlan.name],
                      ['Region', 'US-East'],
                    ].map(([label, value]) => (
                      <div key={label} className="ff-subpanel p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                          {label}
                        </p>
                        <p className="mt-2 text-base font-medium text-slate-950 dark:text-white">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button type="button" onClick={handleSaveSettings} className="ff-button ff-button-primary">
                    {isSaving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
      </section>

      <SubscriptionOverview compact />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <div className="space-y-8">
                  <SettingsCard
                    eyebrow="Profile"
                    title="Personal profile"
                    description="Control how you appear across workflow ownership, approvals, and internal notifications."
                  >
                    <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
                      <div className="ff-subpanel p-5">
                        <div className="ff-avatar h-16 w-16 text-xl">NA</div>
                        <p className="mt-4 text-base font-medium text-slate-950 dark:text-white">Nia Amani</p>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Operations Director</p>
                        <span className="ff-pill mt-5">Admin access</span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {[
                          ['Display name', 'Nia Amani'],
                          ['Email', 'nia@flowforge.ai'],
                          ['Team', 'Operations'],
                          ['Time zone', 'Africa/Blantyre'],
                        ].map(([label, value]) => (
                          <div key={label} className="ff-subpanel p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                              {label}
                            </p>
                            <p className="mt-3 text-base font-medium text-slate-950 dark:text-white">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </SettingsCard>

                  <SettingsCard
                    eyebrow="Team"
                    title="Workspace members"
                    description="See who can build, review, and administer the workspace, including invited members that have not accepted access yet."
                  >
                    <div className="space-y-4">
                      {teamMembers.map((member) => (
                        <div key={member.id} className="ff-subpanel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="ff-avatar">{member.initials}</div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-medium text-slate-950 dark:text-white">{member.name}</p>
                                <span className="ff-pill">{member.role}</span>
                                {member.status === 'Invited' ? <span className="ff-pill">Invited</span> : null}
                              </div>
                              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{member.title}</p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {member.email} · {member.team}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setInvitedEmail(member.email)
                              setInviteRole(member.role)
                              setIsInvitePanelOpen(true)
                              pushToast({
                                tone: 'info',
                                title: 'Member details opened',
                                description: `${member.name} is now the focus of the invite and access flow.`,
                              })
                            }}
                            className="ff-button ff-button-secondary"
                          >
                            <UserPlus className="h-4 w-4" />
                            {member.status === 'Invited' ? 'Resend invite' : 'Manage access'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </SettingsCard>

                  <SettingsCard
                    eyebrow="Workspace"
                    title="Workspace details"
                    description="Manage team metadata, regional defaults, and the operational settings used by automation teams."
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        {
                          icon: Building2,
                          title: 'Workspace name',
                          note: 'Internal and customer-facing labels',
                          value: 'FlowForge Studio',
                        },
                        {
                          icon: Globe,
                          title: 'Default locale',
                          note: 'Regional defaults for scheduling and formatting',
                          value: 'English (Global)',
                        },
                      ].map((item) => (
                        <div key={item.title} className="ff-subpanel p-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                              {createElement(item.icon, { className: 'h-4 w-4' })}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-950 dark:text-white">{item.title}</p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
                            </div>
                          </div>
                          <p className="mt-4 text-base font-medium text-slate-950 dark:text-white">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </SettingsCard>

                  <SettingsCard
                    eyebrow="API access"
                    title="API keys"
                    description="Issue, rotate, and scope access for production automations, internal tools, and external integrations."
                  >
                    <div className="space-y-4">
                      {apiKeys.map((item) => (
                        <div key={item.name} className="ff-subpanel p-4">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm font-medium text-slate-950 dark:text-white">{item.name}</p>
                              <p className="mt-2 font-mono text-sm text-slate-600 dark:text-slate-300">{item.key}</p>
                              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                                {item.scope}
                              </p>
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopyKey(item.key)}
                                className="ff-button ff-button-secondary"
                              >
                                <Copy className="h-4 w-4" />
                                {copiedKey === item.key ? 'Copied' : 'Copy'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRotateKey(item.name)}
                                className="ff-button ff-button-primary"
                                disabled={rotatingKey === item.name}
                              >
                                <KeyRound className="h-4 w-4" />
                                {rotatingKey === item.name ? 'Rotating...' : 'Rotate'}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SettingsCard>
        </div>

        <div className="space-y-8">
                  <SettingsCard
                    eyebrow="Notifications"
                    title="Notification preferences"
                    description="Choose which operational events reach you in-product, by email, or through critical escalation channels."
                  >
                    <div className="space-y-4">
                      <ToggleRow
                        icon={BellRing}
                        label="Workflow alerts"
                        description="Immediate alerts for failed, paused, or rate-limited production automations."
                        enabled={preferences.workflowAlerts}
                        onToggle={() => togglePreference('workflowAlerts')}
                      />
                      <ToggleRow
                        icon={MailCheck}
                        label="Daily summary email"
                        description="A morning digest of completions, escalations, and queue health."
                        enabled={preferences.dailySummary}
                        onToggle={() => togglePreference('dailySummary')}
                      />
                      <ToggleRow
                        icon={Webhook}
                        label="Integration notices"
                        description="Sync failures, degraded webhooks, and external service recovery messages."
                        enabled={preferences.integrationNotices}
                        onToggle={() => togglePreference('integrationNotices')}
                      />
                    </div>
                  </SettingsCard>

                  <SettingsCard
                    eyebrow="Security"
                    title="Security controls"
                    description="Protect operator access and regulate how credentials and sensitive actions are handled across the workspace."
                  >
                    <div className="space-y-4">
                      {currentPlan.id !== 'enterprise' ? (
                        <div className="ff-subpanel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-medium text-slate-950 dark:text-white">Enterprise security add-on</p>
                            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                              SSO enforcement, audit exports, and workspace-wide policy controls are positioned as Enterprise features in this demo.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              window.history.pushState({}, '', '/billing')
                              window.dispatchEvent(new Event('flowforge:navigate'))
                            }}
                            className="ff-button ff-button-secondary"
                          >
                            Compare plans
                          </button>
                        </div>
                      ) : null}
                      <ToggleRow
                        icon={ShieldCheck}
                        label="Mandatory SSO"
                        description="Require identity-provider login for all workspace members."
                        enabled={preferences.mandatorySso}
                        onToggle={() => togglePreference('mandatorySso')}
                      />
                      <ToggleRow
                        icon={LockKeyhole}
                        label="Multi-factor authentication"
                        description="Enforce MFA for admins and privileged automation maintainers."
                        enabled={preferences.multiFactor}
                        onToggle={() => togglePreference('multiFactor')}
                      />
                      <ToggleRow
                        icon={Smartphone}
                        label="Session verification for key rotation"
                        description="Require device confirmation before editing API credentials."
                        enabled={preferences.deviceVerification}
                        onToggle={() => togglePreference('deviceVerification')}
                      />
                    </div>
                  </SettingsCard>

                  <SettingsCard
                    eyebrow="Access"
                    title="Workspace roles"
                    description="Review how team roles map to approval limits, publish controls, and API access."
                  >
                    <div className="space-y-4">
                      {roleCards.map(({ icon, role, detail }) => (
                        <div key={role} className="ff-subpanel flex items-start gap-3 p-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                            {createElement(icon, { className: 'h-4 w-4' })}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-950 dark:text-white">{role}</p>
                            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{detail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SettingsCard>
        </div>
      </div>
    </AppShell>
  )
}
