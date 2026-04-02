import { useState } from 'react'
import { parseKoreanAddress, type ParseResult, type Issue } from '../utils/addressParser'
import { analyzeAddressWithAI, type AIAnalysisResult } from '../utils/aiAddressAnalyzer'
import { InfoIcon, CheckIcon } from './icons'

// ---------------------------------------------------------------------------
// Pre-loaded example addresses for quick testing
// ---------------------------------------------------------------------------
const EXAMPLES = [
  {
    label: '✅ Lengkap',
    address: '[06234] 서울특별시 강남구 테헤란로 152, 101동 203호',
    hint: 'Alamat lengkap dengan kode pos & unit',
  },
  {
    label: '⚠️ Tanpa Detail',
    address: '서울특별시 강남구 테헤란로 152',
    hint: 'Dasar saja, belum ada nomor unit',
  },
  {
    label: 'ℹ️ Format Lama',
    address: '서울특별시 강남구 역삼동 736',
    hint: 'Format jibun (nomor bidang tanah)',
  },
  {
    label: '❌ Bahasa Inggris',
    address: 'Gangnam-gu, Seoul, Teheranro 152',
    hint: 'Tidak bisa digunakan di platform Korea',
  },
]

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SeverityBadge({ severity }: { severity: Issue['severity'] }) {
  const map = {
    error: 'bg-red-100 text-red-700 border-red-200',
    warning: 'bg-amber-100 text-amber-700 border-amber-200',
    info: 'bg-blue-100 text-blue-700 border-blue-200',
  }
  const label = { error: '❌ Salah', warning: '⚠️ Perhatian', info: 'ℹ️ Info' }
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${map[severity]}`}>
      {label[severity]}
    </span>
  )
}

function FormatBadge({ result }: { result: ParseResult }) {
  if (result.format === 'road') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 border border-emerald-200 text-sm font-semibold px-3 py-1 rounded-full">
        ✅ 도로명주소 (Alamat Nama Jalan — Format Resmi)
      </span>
    )
  }
  if (result.format === 'jibun') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 border border-amber-200 text-sm font-semibold px-3 py-1 rounded-full">
        ⚠️ 지번주소 (Format Lama — Nomor Bidang)
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-800 border border-red-200 text-sm font-semibold px-3 py-1 rounded-full">
      ❌ Format Tidak Dikenal
    </span>
  )
}

function ComponentRow({
  label,
  value,
  ok,
  hint,
}: {
  label: string
  value: string | null
  ok: boolean
  hint: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-base">{ok ? '✅' : '—'}</span>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-semibold text-slate-700">{label}</span>
        {value ? (
          <span className="ml-2 font-mono text-sm text-indigo-700 font-bold">{value}</span>
        ) : (
          <span className="ml-2 text-slate-400 text-sm italic">{hint}</span>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// How-to-fill mock form
// ---------------------------------------------------------------------------

function HowToFillForm({ result }: { result: ParseResult }) {
  if (!result.basicAddress && !result.postalCode) return null

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <h3 className="font-bold text-slate-800 text-base">
        🖥️ Cara Mengisi di Platform Korea
      </h3>
      <p className="text-slate-500 text-sm">
        Salin nilai di bawah ini ke kolom formulir yang sesuai saat berbelanja atau mendaftar di website Korea.
      </p>

      <div className="space-y-3">
        {/* Postal code */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            우편번호 · Kode Pos
          </label>
          <div className="rounded-lg border-2 border-slate-200 bg-slate-50 px-4 py-2.5 flex items-center justify-between gap-3">
            {result.postalCode ? (
              <>
                <span className="font-mono font-bold text-slate-800">{result.postalCode}</span>
                <span className="text-xs text-emerald-600 font-semibold">✅ Ditemukan</span>
              </>
            ) : (
              <span className="text-slate-400 italic text-sm">
                Tidak ditemukan — gunakan tombol "Cari Kode Pos" di platform Korea
              </span>
            )}
          </div>
        </div>

        {/* Basic address */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            기본주소 · Alamat Dasar
            <span className="ml-2 text-indigo-600 normal-case font-normal">← salin seluruh bagian ini</span>
          </label>
          <div className="rounded-lg border-2 border-indigo-200 bg-indigo-50 px-4 py-2.5">
            {result.basicAddress ? (
              <span className="font-mono text-sm text-indigo-800 font-bold">{result.basicAddress}</span>
            ) : (
              <span className="text-slate-400 italic text-sm">Tidak dapat ditentukan</span>
            )}
          </div>
          <p className="text-xs text-slate-400">Kolom ini biasanya terisi otomatis setelah pencarian Kakao Postcode.</p>
        </div>

        {/* Detail address */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            상세주소 · Alamat Detail
            <span className="ml-2 text-rose-600 normal-case font-normal">← isi manual</span>
          </label>
          <div
            className={`rounded-lg border-2 px-4 py-2.5 ${
              result.detail
                ? 'border-rose-200 bg-rose-50'
                : 'border-dashed border-rose-300 bg-rose-50'
            }`}
          >
            {result.detail ? (
              <span className="font-mono text-sm text-rose-700 font-bold">{result.detail}</span>
            ) : (
              <span className="text-rose-400 italic text-sm">
                ⚠️ Belum ada — ketik nomor unit/lantai/kamar Anda di sini
              </span>
            )}
          </div>
          {!result.detail && (
            <p className="text-xs text-amber-600">
              Contoh: <span className="font-mono font-bold">101동 203호</span> · <span className="font-mono font-bold">3층</span> · <span className="font-mono font-bold">기숙사 A동 5호</span>
            </p>
          )}
        </div>
      </div>

      {/* Visual tip */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
        <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">💡 Tips Platform Korea</p>
        <ul className="space-y-1.5 text-sm text-slate-600">
          <li className="flex gap-2">
            <span className="text-indigo-500 font-bold shrink-0">1.</span>
            Klik tombol <span className="font-semibold">"우편번호 찾기"</span> (cari kode pos) di formulir
          </li>
          <li className="flex gap-2">
            <span className="text-indigo-500 font-bold shrink-0">2.</span>
            Ketik nama jalan atau gedung di kotak pencarian → pilih alamat yang muncul
          </li>
          <li className="flex gap-2">
            <span className="text-indigo-500 font-bold shrink-0">3.</span>
            Kolom <span className="font-semibold">기본주소</span> terisi otomatis — jangan ubah
          </li>
          <li className="flex gap-2">
            <span className="text-indigo-500 font-bold shrink-0">4.</span>
            Isi kolom <span className="font-semibold">상세주소</span> secara manual dengan nomor unit/lantai
          </li>
        </ul>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// AI result panel sub-component
// ---------------------------------------------------------------------------

function AIResultPanel({ result, address }: { result: AIAnalysisResult; address: string }) {
  const borderColor =
    !result.isValid
      ? 'border-red-300'
      : result.issues.some((i) => i.severity === 'warning')
      ? 'border-amber-300'
      : 'border-emerald-300'

  return (
    <div className={`rounded-2xl border-2 ${borderColor} bg-white shadow-md overflow-hidden`}>
      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between bg-gradient-to-r from-violet-600 via-pink-500 to-indigo-500">
        <div className="flex items-center gap-2">
          <span className="text-white text-base">✨</span>
          <span className="text-white font-bold text-sm">Analisis AI</span>
        </div>
        <span className="bg-white/20 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full">
          Didukung Gemini 2.0 Flash
        </span>
      </div>

      <div className="p-5 space-y-4">
        {/* Explanation */}
        <p className="text-sm text-slate-700 leading-relaxed">{result.explanation}</p>

        {/* Corrected address */}
        {result.correctedAddress && result.correctedAddress !== address && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-1.5">
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              ✅ Saran Perbaikan Alamat
            </p>
            <p className="font-mono text-sm font-bold text-emerald-800">{result.correctedAddress}</p>
          </div>
        )}

        {/* Issues */}
        {result.issues.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Temuan AI</p>
            <div className="space-y-2">
              {result.issues.map((issue, i) => {
                const style =
                  issue.severity === 'error'
                    ? 'bg-red-50 border-red-200'
                    : issue.severity === 'warning'
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-blue-50 border-blue-200'
                const badge =
                  issue.severity === 'error'
                    ? 'bg-red-100 text-red-700 border-red-200'
                    : issue.severity === 'warning'
                    ? 'bg-amber-100 text-amber-700 border-amber-200'
                    : 'bg-blue-100 text-blue-700 border-blue-200'
                const label =
                  issue.severity === 'error' ? '❌ Salah' : issue.severity === 'warning' ? '⚠️ Perhatian' : 'ℹ️ Info'
                return (
                  <div key={i} className={`rounded-xl border p-3.5 space-y-1 ${style}`}>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badge}`}>
                        {label}
                      </span>
                      <span className="text-sm font-semibold text-slate-700">{issue.message}</span>
                    </div>
                    <p className="text-sm text-slate-500 pl-1">💡 {issue.suggestion}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Component breakdown */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Komponen Terdeteksi (AI)</p>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 bg-slate-50 rounded-xl p-4">
            {([
              ['우편번호 · Kode Pos', result.components.postalCode],
              ['시도 · Provinsi', result.components.sido],
              ['시군구 · Kab/Kota', result.components.sigungu],
              ['도로명 · Nama Jalan', result.components.roadName],
              ['번호 · No. Gedung', result.components.buildingNumber],
              ['상세주소 · Detail', result.components.detail],
            ] as [string, string | null][]).map(([label, value]) => (
              <div key={label} className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0">{value ? '✅' : '—'}</span>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-slate-600">{label}</span>
                  {value ? (
                    <span className="ml-1.5 font-mono text-xs text-indigo-700 font-bold">{value}</span>
                  ) : (
                    <span className="ml-1.5 text-slate-400 text-xs italic">tidak ada</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}



export default function AddressValidator() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ParseResult | null>(null)
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null)
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!input.trim()) return
    // Always run regex parser
    setResult(parseKoreanAddress(input))
    // Run AI analysis
    setAiResult(null)
    setAiError(null)
    setIsAiLoading(true)
    try {
      const res = await analyzeAddressWithAI(input)
      setAiResult(res)
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Gagal menghubungi AI')
    } finally {
      setIsAiLoading(false)
    }
  }

  const handleExample = (address: string) => {
    setInput(address)
    setResult(parseKoreanAddress(address))
    setAiResult(null)
    setAiError(null)
  }

  const hasErrors = result?.issues.some((i) => i.severity === 'error') ?? false
  const hasWarnings = result?.issues.some((i) => i.severity === 'warning') ?? false

  const overallColor = !result
    ? ''
    : hasErrors
    ? 'border-red-300 bg-red-50'
    : hasWarnings
    ? 'border-amber-300 bg-amber-50'
    : 'border-emerald-300 bg-emerald-50'

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 bg-violet-100 text-violet-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
          Langkah 4 · Validasi Alamat
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">Cek Alamat Korea Anda</h2>
        <p className="text-slate-500 text-base max-w-xl mx-auto">
          Punya alamat Korea dari teman, paket, atau dokumen HR? Tempel di sini untuk
          mengecek apakah formatnya sudah benar dan cara mengisinya di formulir Korea.
        </p>
      </div>

      {/* Input section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">
            Tempel atau ketik alamat Korea di sini:
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleAnalyze()
              }
            }}
            placeholder="cth. [06234] 서울특별시 강남구 테헤란로 152, 101동 203호"
            rows={3}
            className="w-full rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:outline-none px-4 py-3 text-sm font-mono text-slate-800 placeholder:text-slate-300 transition-colors resize-none"
          />
          <p className="text-xs text-slate-400">Tekan Enter atau klik tombol di bawah untuk menganalisis.</p>
        </div>

        {/* Quick examples */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Coba contoh:
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.address}
                onClick={() => handleExample(ex.address)}
                title={ex.hint}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700 transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!input.trim() || isAiLoading}
          className="btn-ai-gradient w-full flex items-center justify-center gap-2 py-3"
        >
          {isAiLoading ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Menganalisis dengan AI...
            </>
          ) : (
            <>
              <span>✨</span>
              Analisis dengan AI
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {(result || isAiLoading || aiError) && (
        <>
          {/* AI loading placeholder */}
          {isAiLoading && !aiResult && (
            <div className="rounded-2xl border-2 border-violet-200 bg-violet-50 p-6 flex items-center gap-4">
              <svg className="animate-spin w-6 h-6 text-violet-500 shrink-0" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              <div>
                <p className="font-semibold text-violet-700">Menganalisis dengan Gemini AI…</p>
                <p className="text-sm text-violet-500">Mohon tunggu sebentar</p>
              </div>
            </div>
          )}

          {/* AI error */}
          {aiError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              ⚠️ AI tidak tersedia saat ini — menampilkan hasil analisis lokal. <span className="opacity-60">({aiError})</span>
            </div>
          )}

          {/* AI result panel */}
          {aiResult && <AIResultPanel result={aiResult} address={input} />}

          {/* Regex result card (always shown as secondary/fallback analysis) */}
          {result && (<>
          {/* Overall result card */}
          <div className={`rounded-2xl border-2 ${overallColor} p-5 space-y-5`}>
            {/* Format badge + confidence */}
            <div className="flex flex-wrap items-center gap-3">
              <FormatBadge result={result} />
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  result.confidence === 'high'
                    ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                    : result.confidence === 'medium'
                    ? 'bg-amber-100 text-amber-700 border-amber-200'
                    : 'bg-red-100 text-red-700 border-red-200'
                }`}
              >
                Keakuratan:{' '}
                {result.confidence === 'high'
                  ? '🟢 Tinggi'
                  : result.confidence === 'medium'
                  ? '🟡 Sedang'
                  : '🔴 Rendah'}
              </span>
            </div>

            {/* Component checklist */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Komponen Terdeteksi
              </p>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 bg-white/60 rounded-xl p-4">
                <ComponentRow
                  label="우편번호 · Kode Pos"
                  value={result.postalCode}
                  ok={!!result.postalCode}
                  hint="Tidak ditemukan"
                />
                <ComponentRow
                  label="시도 · Provinsi"
                  value={result.sido}
                  ok={!!result.sido}
                  hint="Tidak ditemukan"
                />
                <ComponentRow
                  label="시군구 · Kabupaten/Kota"
                  value={result.sigungu}
                  ok={!!result.sigungu}
                  hint="Tidak ditemukan"
                />
                <ComponentRow
                  label={result.format === 'jibun' ? '동 · Nama Kelurahan' : '도로명 · Nama Jalan'}
                  value={result.roadOrDong}
                  ok={!!result.roadOrDong}
                  hint="Tidak ditemukan"
                />
                <ComponentRow
                  label="번호 · Nomor Gedung"
                  value={result.buildingNumber}
                  ok={!!result.buildingNumber}
                  hint="Tidak ditemukan"
                />
                <ComponentRow
                  label="상세주소 · Unit/Lantai"
                  value={result.detail}
                  ok={!!result.detail}
                  hint="Tidak ada — perlu ditambahkan"
                />
              </div>
            </div>

            {/* Issues */}
            {result.issues.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Temuan & Saran
                </p>
                <div className="space-y-2">
                  {result.issues.map((issue) => (
                    <div
                      key={issue.code}
                      className="bg-white/80 rounded-xl border border-white p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <SeverityBadge severity={issue.severity} />
                        <span className="text-sm font-semibold text-slate-700">
                          {issue.message}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed pl-1">
                        💡 {issue.suggestion}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No issues */}
            {result.issues.length === 0 && (
              <div className="flex items-center gap-3 bg-white/80 rounded-xl px-4 py-3">
                <CheckIcon className="w-5 h-5 text-emerald-500 shrink-0" />
                <p className="text-sm font-semibold text-emerald-700">
                  Tidak ada masalah terdeteksi — alamat ini terlihat lengkap dan valid!
                </p>
              </div>
            )}

            {/* Parsed breakdown */}
            {(result.basicAddress || result.detail) && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Hasil Penguraian
                </p>
                <div className="bg-white/80 rounded-xl p-4 space-y-2 font-mono text-sm">
                  <div className="flex gap-2 flex-wrap">
                    <span className="text-slate-400 shrink-0 w-32">기본주소:</span>
                    <span className="text-indigo-700 font-bold">{result.basicAddress || '—'}</span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <span className="text-slate-400 shrink-0 w-32">상세주소:</span>
                    {result.detail ? (
                      <span className="text-rose-600 font-bold">{result.detail}</span>
                    ) : (
                      <span className="text-rose-300 italic font-sans font-normal">
                        ⚠️ Belum ada — isi nomor unit/lantai secara manual
                      </span>
                    )}
                  </div>
                  {result.postalCode && (
                    <div className="flex gap-2 flex-wrap">
                      <span className="text-slate-400 shrink-0 w-32">우편번호:</span>
                      <span className="text-slate-700 font-bold">{result.postalCode}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* How to fill mock form */}
          <HowToFillForm result={result} />

          {/* Encourage using Kakao search */}
          {(hasErrors || result.format === 'jibun' || !result.postalCode) && (
            <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-5 flex gap-4">
              <InfoIcon className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-indigo-800">
                  Rekomendasi: Gunakan Pencarian Kakao Postcode
                </p>
                <p className="text-sm text-indigo-700 leading-relaxed">
                  Cara paling akurat untuk mendapatkan alamat Korea yang valid adalah menggunakan
                  fitur pencarian resmi di{' '}
                  <strong>Langkah 2 — Cari Alamat</strong>. Hasilnya langsung terformat dengan
                  benar dan menyertakan kode pos terbaru.
                </p>
              </div>
            </div>
          )}
          </>)}
        </>
      )}

      {/* Empty state hint */}
      {!result && !isAiLoading && !aiError && (
        <div className="text-center py-8 space-y-3">
          <div className="text-5xl">🔍</div>
          <p className="text-slate-400 text-sm">
            Tempel alamat Korea di atas dan klik <strong>"Analisis Alamat"</strong>
          </p>
          <p className="text-slate-300 text-xs">
            Atau pilih salah satu contoh untuk melihat cara kerja validator ini
          </p>
        </div>
      )}
    </div>
  )
}
