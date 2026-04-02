import { CheckIcon } from './icons'

interface Step {
  id: 1 | 2 | 3
  label: string
  sublabel: string
}

const STEPS: Step[] = [
  { id: 1, label: 'Anatomi', sublabel: 'Pahami strukturnya' },
  { id: 2, label: 'Cari', sublabel: 'Temukan alamat nyata' },
  { id: 3, label: 'Isi Formulir', sublabel: 'Gunakan di checkout' },
]

interface Props {
  activeStep: 1 | 2 | 3
  maxUnlockedStep: 1 | 2 | 3
  onStepClick: (step: 1 | 2 | 3) => void
}

export default function StepIndicator({ activeStep, maxUnlockedStep, onStepClick }: Props) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-center gap-0">
        {STEPS.map((step, index) => {
          const isDone = step.id < activeStep
          const isActive = step.id === activeStep
          const isLocked = step.id > maxUnlockedStep
          const isClickable = !isLocked && step.id !== activeStep

          return (
            <li key={step.id} className="flex items-center">
              <button
                onClick={() => isClickable && onStepClick(step.id)}
                disabled={isLocked}
                aria-current={isActive ? 'step' : undefined}
                className={[
                  'flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl transition-all duration-200 min-w-[110px]',
                  isActive
                    ? 'cursor-default'
                    : isLocked
                    ? 'cursor-not-allowed opacity-40'
                    : 'cursor-pointer hover:bg-slate-100',
                ].join(' ')}
              >
                {/* Circle */}
                <span
                  className={[
                    'flex items-center justify-center w-9 h-9 rounded-full font-bold text-sm border-2 transition-all duration-200',
                    isDone
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : isActive
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-300 text-slate-400',
                  ].join(' ')}
                >
                  {isDone ? <CheckIcon className="w-4 h-4" /> : step.id}
                </span>

                {/* Labels */}
                <span
                  className={[
                    'text-sm font-semibold leading-tight',
                    isActive ? 'text-indigo-700' : isDone ? 'text-emerald-600' : 'text-slate-400',
                  ].join(' ')}
                >
                  {step.label}
                </span>
                <span className="text-xs text-slate-400 text-center leading-tight hidden sm:block">
                  {step.sublabel}
                </span>
              </button>

              {/* Connector */}
              {index < STEPS.length - 1 && (
                <div
                  className={[
                    'h-0.5 w-8 sm:w-12 mx-1 rounded-full transition-colors duration-300',
                    step.id < activeStep ? 'bg-emerald-400' : 'bg-slate-200',
                  ].join(' ')}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
