import { useState } from 'react'
import './index.css'
import StepIndicator from './components/StepIndicator'
import AddressAnatomy from './components/AddressAnatomy'
import AddressSearch, { type SelectedAddress } from './components/AddressSearch'
import FormGuide from './components/FormGuide'
import AddressValidator from './components/AddressValidator'

type Step = 1 | 2 | 3
type Page = 'guide' | 'validator'

function App() {
  const [page, setPage] = useState<Page>('guide')
  const [activeStep, setActiveStep] = useState<Step>(1)
  const [maxUnlocked, setMaxUnlocked] = useState<Step>(1)
  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress | null>(null)

  const goToStep = (step: Step) => {
    setActiveStep(step)
    if (step > maxUnlocked) setMaxUnlocked(step)
  }

  const handleAddressSelect = (address: SelectedAddress) => {
    setSelectedAddress(address)
    if (maxUnlocked < 3) setMaxUnlocked(3)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* Page header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">🇰🇷</span>
          <div>
            <h1 className="text-base font-bold text-slate-800 leading-tight">
              Panduan Alamat Korea
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Belajar membaca, mencari, dan mengisi alamat Korea untuk pengguna Indonesia
            </p>
          </div>

          {/* Page switcher tabs */}
          <nav className="ml-auto flex items-center gap-1 bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setPage('guide')}
              className={[
                'flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all',
                page === 'guide'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700',
              ].join(' ')}
            >
              <span>📖</span>
              <span className="hidden sm:inline">Panduan</span>
            </button>
            <button
              onClick={() => setPage('validator')}
              className={[
                'flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all',
                page === 'validator'
                  ? 'bg-white text-violet-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700',
              ].join(' ')}
            >
              <span>🔍</span>
              <span className="hidden sm:inline">Cek Alamat</span>
            </button>
          </nav>

          <span className="text-xl">🇮🇩</span>
        </div>
      </header>

      {/* Step indicator — only shown on guide page */}
      {page === 'guide' && (
        <div className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-3">
            <StepIndicator
              activeStep={activeStep}
              maxUnlockedStep={maxUnlocked}
              onStepClick={goToStep}
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {page === 'guide' && (
          <>
            {activeStep === 1 && (
              <AddressAnatomy onNext={() => goToStep(2)} />
            )}
            {activeStep === 2 && (
              <AddressSearch
                selectedAddress={selectedAddress}
                onAddressSelect={handleAddressSelect}
                onNext={() => goToStep(3)}
              />
            )}
            {activeStep === 3 && (
              <FormGuide selectedAddress={selectedAddress} />
            )}
          </>
        )}

        {page === 'validator' && <AddressValidator />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-16 py-6">
        <div className="max-w-4xl mx-auto px-4 text-center text-xs text-slate-400 space-y-1">
          <p>
            Pencarian alamat didukung oleh{' '}
            <a
              href="https://postcode.map.daum.net"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-500 hover:underline"
            >
              Kakao Postcode API
            </a>
          </p>
          <p>Dibuat dengan React + Vite + Tailwind CSS · Untuk keperluan edukasi</p>
        </div>
      </footer>
    </div>
  )
}

export default App
