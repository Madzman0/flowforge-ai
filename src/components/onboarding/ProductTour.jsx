import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react'

const TOUR_STORAGE_KEY = 'flowforge-ai-tour-completed-v1'

const tourSteps = [
  {
    id: 'overview',
    route: '/',
    targetId: 'dashboard-overview',
    title: 'Overview',
    description:
      'Start here to understand what FlowForge AI does and how the platform is organized.',
  },
  {
    id: 'builder',
    route: '/',
    targetId: 'dashboard-builder',
    title: 'Automation Builder',
    description:
      'Review the workflow logic, AI steps, and editing controls that power each automation.',
  },
  {
    id: 'integrations',
    route: '/',
    targetId: 'dashboard-integrations',
    title: 'Integrations',
    description:
      'Connect business tools, monitor sync health, and simulate real operational app behavior.',
  },
  {
    id: 'analytics',
    route: '/',
    targetId: 'dashboard-analytics',
    title: 'Analytics',
    description:
      'Track workflow volume, AI quality, and key operating metrics for the selected filters.',
  },
  {
    id: 'settings',
    route: '/settings',
    targetId: 'settings-overview',
    title: 'Settings',
    description:
      'Manage workspace preferences, security defaults, API keys, and other team operating controls.',
  },
]

const MotionDiv = motion.div

function navigate(route) {
  if (window.location.pathname !== route) {
    window.history.pushState({}, '', route)
    window.dispatchEvent(new Event('flowforge:navigate'))
  }
}

export default function ProductTour({ pathname }) {
  const [isOpen, setIsOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [highlightRect, setHighlightRect] = useState(null)

  const currentStep = tourSteps[stepIndex]
  const isLastStep = stepIndex === tourSteps.length - 1

  useEffect(() => {
    try {
      if (window.localStorage.getItem(TOUR_STORAGE_KEY) === 'true') {
        return undefined
      }
    } catch {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setIsOpen(true)
    }, 900)

    function handleStartTour() {
      setStepIndex(0)
      setIsOpen(true)
      try {
        window.localStorage.removeItem(TOUR_STORAGE_KEY)
      } catch {
        // no-op
      }
    }

    window.addEventListener('flowforge:start-tour', handleStartTour)

    return () => {
      window.clearTimeout(timeoutId)
      window.removeEventListener('flowforge:start-tour', handleStartTour)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    if (pathname !== currentStep.route) {
      navigate(currentStep.route)
      return undefined
    }

    let frameId = 0
    const timeoutId = window.setTimeout(() => {
      const element = document.getElementById(currentStep.targetId)

      if (!element) {
        setHighlightRect(null)
        return
      }

      element.scrollIntoView({ behavior: 'smooth', block: 'center' })

      frameId = window.requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect()
        setHighlightRect({
          top: Math.max(8, rect.top - 10),
          left: Math.max(8, rect.left - 10),
          width: Math.min(window.innerWidth - 16, rect.width + 20),
          height: rect.height + 20,
        })
      })
    }, 220)

    function updateRect() {
      const element = document.getElementById(currentStep.targetId)

      if (!element) {
        setHighlightRect(null)
        return
      }

      const rect = element.getBoundingClientRect()
      setHighlightRect({
        top: Math.max(8, rect.top - 10),
        left: Math.max(8, rect.left - 10),
        width: Math.min(window.innerWidth - 16, rect.width + 20),
        height: rect.height + 20,
      })
    }

    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect, true)

    return () => {
      window.clearTimeout(timeoutId)
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect, true)
    }
  }, [currentStep, isOpen, pathname])

  const stepLabel = useMemo(
    () => `Step ${stepIndex + 1} of ${tourSteps.length}`,
    [stepIndex],
  )

  function completeTour() {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, 'true')
    } catch {
      // no-op
    }

    setIsOpen(false)
    setHighlightRect(null)
  }

  if (!isOpen) {
    return null
  }

  return (
    <AnimatePresence>
      <MotionDiv
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-[110]"
      >
        <div className="absolute inset-0 bg-slate-950/28" />

        {highlightRect ? (
          <MotionDiv
            layout
            transition={{ duration: 0.18 }}
            className="absolute rounded-2xl border border-sky-400/60 bg-transparent shadow-[0_0_0_9999px_rgba(2,6,23,0.52)]"
            style={highlightRect}
          />
        ) : null}

        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-auto fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[380px]"
        >
          <div className="ff-panel overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="ff-pill">
                      <Sparkles className="h-3.5 w-3.5" />
                      Guided tour
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{stepLabel}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-slate-950 dark:text-white">
                    {currentStep.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {currentStep.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={completeTour}
                  className="ff-button ff-button-secondary ff-icon-button"
                  aria-label="Close tour"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={completeTour}
                  className="ff-button ff-button-secondary"
                >
                  Skip tour
                </button>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setStepIndex((current) => Math.max(0, current - 1))}
                    disabled={stepIndex === 0}
                    className="ff-button ff-button-secondary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isLastStep) {
                        completeTour()
                        navigate('/')
                        return
                      }

                      setStepIndex((current) => current + 1)
                    }}
                    className="ff-button ff-button-primary"
                  >
                    {isLastStep ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Finish
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </MotionDiv>
      </MotionDiv>
    </AnimatePresence>
  )
}
