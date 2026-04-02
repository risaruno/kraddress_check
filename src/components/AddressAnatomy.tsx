import { useState } from 'react'
import { ArrowRightIcon } from './icons'

interface Segment {
  korean: string
  romanized: string
  label: string
  description: string
  example: string
  colorClasses: {
    bg: string
    text: string
    border: string
    badge: string
    badgeText: string
    dot: string
  }
}

const SEGMENTS: Segment[] = [
  {
    korean: '서울특별시',
    romanized: 'Seoul',
    label: 'Provinsi / Kota Metropolitan',
    description:
      "Unit administratif tingkat teratas Korea. Terdiri dari 9 provinsi (도), Seoul (서울특별시), dan 6 kota metropolitan lainnya. Setara dengan Provinsi di Indonesia.",
    example: '서울특별시, 경기도, 부산광역시',
    colorClasses: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-800',
      border: 'border-indigo-300',
      badge: 'bg-indigo-600',
      badgeText: 'text-white',
      dot: 'bg-indigo-500',
    },
  },
  {
    korean: '강남구',
    romanized: 'Gangnam-gu',
    label: 'Kabupaten / Kota (구/군/시)',
    description:
      'Unit tingkat kedua. "구" (gu) adalah distrik dalam kota besar. "군" (gun) adalah kabupaten di daerah pedesaan. "시" (si) adalah kota kecil dalam provinsi. Setara dengan Kabupaten/Kota di Indonesia.',
    example: '강남구, 종로구, 수원시',
    colorClasses: {
      bg: 'bg-sky-50',
      text: 'text-sky-800',
      border: 'border-sky-300',
      badge: 'bg-sky-500',
      badgeText: 'text-white',
      dot: 'bg-sky-500',
    },
  },
  {
    korean: '테헤란로',
    romanized: 'Teheran-ro',
    label: 'Nama Jalan (도로명)',
    description:
      'Sistem alamat berbasis nama jalan (도로명주소) yang resmi sejak 2014. "로" (ro) berarti jalan besar/boulevard. "길" (gil) berarti gang/jalan kecil yang bercabang dari jalan utama. Mirip dengan "Jl." di Indonesia.',
    example: '테헤란로, 강남대로, 역삼길',
    colorClasses: {
      bg: 'bg-teal-50',
      text: 'text-teal-800',
      border: 'border-teal-300',
      badge: 'bg-teal-500',
      badgeText: 'text-white',
      dot: 'bg-teal-500',
    },
  },
  {
    korean: '152',
    romanized: '152',
    label: 'Nomor Bangunan (건물번호)',
    description:
      'Nomor bangunan di sepanjang jalan. Nomor ganjil di satu sisi, genap di sisi lain — mirip dengan alamat Indonesia. Nomor bertambah semakin jauh dari titik awal jalan.',
    example: '152, 34, 100-1',
    colorClasses: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-300',
      badge: 'bg-amber-500',
      badgeText: 'text-white',
      dot: 'bg-amber-500',
    },
  },
  {
    korean: '101호',
    romanized: 'Unit 101',
    label: 'Detail / Unit (상세주소)',
    description:
      'Unit spesifik dalam gedung: nomor apartemen, lantai, suite, dll. "호" (ho) artinya unit/kamar. Bagian ini TIDAK dikembalikan oleh API pencarian alamat — harus diisi manual oleh pengguna.',
    example: '101호, 3층, B동 201호',
    colorClasses: {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-300',
      badge: 'bg-rose-500',
      badgeText: 'text-white',
      dot: 'bg-rose-500',
    },
  },
]

const FULL_ROMANIZED = 'Seoul, Gangnam-gu, Teheran-ro 152, Unit 101'

// Indonesian address breakdown for comparison
const ID_ADDRESS = 'Jl. Jenderal Sudirman No. 123, RT 01/RW 02, Kel. Senayan, Kec. Kebayoran Baru, Kota Jakarta Selatan, DKI Jakarta 12190'

const ID_PARTS = [
  { label: 'Jalan + Nomor', value: 'Jl. Jend. Sudirman No. 123', color: 'text-teal-700', dot: 'bg-teal-500' },
  { label: 'RT/RW', value: 'RT 01/RW 02', color: 'text-amber-700', dot: 'bg-amber-500' },
  { label: 'Kelurahan', value: 'Kel. Senayan', color: 'text-rose-700', dot: 'bg-rose-500' },
  { label: 'Kecamatan', value: 'Kec. Kebayoran Baru', color: 'text-pink-700', dot: 'bg-pink-500' },
  { label: 'Kabupaten/Kota', value: 'Kota Jakarta Selatan', color: 'text-sky-700', dot: 'bg-sky-500' },
  { label: 'Provinsi', value: 'DKI Jakarta', color: 'text-indigo-700', dot: 'bg-indigo-500' },
]

interface Props {
  onNext: () => void
}

export default function AddressAnatomy({ onNext }: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const activeSeg = activeIndex !== null ? SEGMENTS[activeIndex] : null

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
          Langkah 1 · Anatomi
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
          Anatomi Alamat Korea
        </h2>
        <p className="text-slate-500 text-base max-w-xl mx-auto">
          Alamat Korea ditulis dari <strong>besar → kecil</strong>, kebalikan dari format Indonesia.
          Klik setiap segmen berwarna untuk mempelajari lebih lanjut.
        </p>
      </div>

      {/* Interactive address display */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <span className="text-xs text-slate-400 font-mono ml-1">contoh-alamat.kr</span>
        </div>

        <div className="px-5 py-6 space-y-4">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
            Korea (Resmi — Hangeul)
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3">
            {SEGMENTS.map((seg, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                className={[
                  'relative px-3 py-1.5 rounded-lg border-2 font-bold text-lg sm:text-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1',
                  seg.colorClasses.bg,
                  seg.colorClasses.text,
                  seg.colorClasses.border,
                  activeIndex === i
                    ? 'scale-105 shadow-md ring-2 ring-offset-1 ring-current'
                    : 'hover:scale-103 hover:shadow-sm',
                ].join(' ')}
                aria-pressed={activeIndex === i}
              >
                {seg.korean}
                {i === 2 && (
                  <span className="text-slate-400 font-normal ml-2 text-base">152,</span>
                )}
              </button>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">
              Romanisasi (Latin)
            </p>
            <p className="text-slate-500 font-mono text-sm">{FULL_ROMANIZED}</p>
          </div>
        </div>
      </div>

      {/* Info panel for selected segment */}
      <div
        className={[
          'rounded-2xl border-2 p-5 transition-all duration-200 overflow-hidden',
          activeSeg
            ? `${activeSeg.colorClasses.bg} ${activeSeg.colorClasses.border}`
            : 'border-dashed border-slate-200 bg-slate-50',
          activeSeg ? 'opacity-100 max-h-96' : 'opacity-60 max-h-20',
        ].join(' ')}
      >
        {activeSeg ? (
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${activeSeg.colorClasses.badge} ${activeSeg.colorClasses.badgeText} shrink-0 mt-0.5`}
              >
                {activeIndex! + 1}
              </span>
              <div>
                <h3 className={`font-bold text-lg ${activeSeg.colorClasses.text}`}>
                  {activeSeg.label}
                </h3>
                <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                  {activeSeg.description}
                </p>
              </div>
            </div>
            <div className="ml-11">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">
                Contoh
              </p>
              <p className="font-mono text-sm text-slate-600">{activeSeg.example}</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-400 text-sm text-center pt-1">
            ☝️ Klik segmen berwarna di atas untuk melihat detail
          </p>
        )}
      </div>

      {/* Korean vs Indonesian comparison */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h3 className="font-bold text-slate-700 text-lg">🌏 Perbandingan Urutan Alamat Korea vs Indonesia</h3>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Korean order */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              🇰🇷 Korea (Besar → Kecil)
            </p>
            {SEGMENTS.map((seg, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0 ${seg.colorClasses.dot}`} />
                <span className={`text-sm font-medium ${seg.colorClasses.text}`}>
                  {seg.label.split(' (')[0]}
                </span>
                <span className="text-slate-400 text-xs ml-auto font-mono">{seg.korean}</span>
              </div>
            ))}
          </div>

          {/* Indonesian order */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              🇮🇩 Indonesia (Kecil → Besar)
            </p>
            {ID_PARTS.map((part, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0 ${part.dot}`} />
                <span className={`text-sm font-medium ${part.color}`}>{part.label}</span>
                <span className="text-slate-400 text-xs ml-auto font-mono truncate max-w-[90px]" title={part.value}>
                  {part.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Indonesian address */}
        <div className="rounded-xl bg-green-50 border border-green-200 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-green-700">
            🇮🇩 Contoh Alamat Indonesia Lengkap
          </p>
          <p className="font-mono text-sm text-green-800 leading-relaxed">{ID_ADDRESS}</p>
          <p className="text-xs text-green-600">
            Perhatikan urutan: dimulai dari nama jalan (terkecil) hingga provinsi (terbesar)
          </p>
        </div>

        <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">
          <strong>💡 Poin penting:</strong> Alamat Indonesia dimulai dari <em>jalan</em> (kecil) lalu ke <em>provinsi</em> (besar).
          Alamat Korea justru sebaliknya — dimulai dari <em>provinsi</em> lalu ke <em>unit</em>.
          Bayangkan alamat Korea dibaca dari kanan ke kiri jika Anda terbiasa dengan format Indonesia.
        </div>
      </div>

      {/* Segment legend */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {SEGMENTS.map((seg, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(activeIndex === i ? null : i)}
            className={[
              'rounded-xl border-2 p-3 text-center transition-all hover:shadow-sm',
              seg.colorClasses.bg,
              seg.colorClasses.border,
              activeIndex === i ? 'shadow-md scale-105' : '',
            ].join(' ')}
          >
            <p className={`font-bold text-sm ${seg.colorClasses.text}`}>{seg.korean}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-tight">
              {seg.label.split(' (')[0]}
            </p>
          </button>
        ))}
      </div>

      {/* Real-world scenario examples */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div>
          <h3 className="font-bold text-slate-700 text-lg">🗂️ Contoh Skenario Alamat Nyata</h3>
          <p className="text-slate-400 text-sm mt-1">
            Begini penampakan alamat Korea lengkap dalam berbagai situasi pengiriman.
          </p>
        </div>

        <div className="space-y-4">
          {/* Scenario 1 — Apartment */}
          <div className="rounded-xl border-2 border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
              <span className="text-base">🏠</span>
              <span className="font-bold text-slate-700 text-sm">Apartemen / Rumah Biasa</span>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className={`rounded-lg p-3 border-2 ${SEGMENTS[2].colorClasses.bg} ${SEGMENTS[2].colorClasses.border}`}>
                  <p className="text-xs font-bold text-slate-500 mb-1">기본주소 · Alamat Dasar</p>
                  <p className={`font-bold text-sm ${SEGMENTS[2].colorClasses.text}`}>서울특별시 강남구 테헤란로 152</p>
                  <p className="text-xs text-slate-400 mt-1">→ Diisi otomatis oleh pencarian</p>
                </div>
                <div className={`rounded-lg p-3 border-2 ${SEGMENTS[4].colorClasses.bg} ${SEGMENTS[4].colorClasses.border}`}>
                  <p className="text-xs font-bold text-slate-500 mb-1">상세주소 · Alamat Detail</p>
                  <p className={`font-bold text-sm ${SEGMENTS[4].colorClasses.text}`}>101호</p>
                  <p className="text-xs text-slate-400 mt-1">→ Unit 101 — isi manual</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
                💡 Untuk apartemen, cukup tulis nomor unit diikuti <strong>호</strong> (mis. 305호 = unit 305).
                Jika ada blok gedung, tambahkan <strong>동</strong> di depan (mis. A동 305호).
              </p>
            </div>
          </div>

          {/* Scenario 2 — Company Office */}
          <div className="rounded-xl border-2 border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
              <span className="text-base">🏢</span>
              <span className="font-bold text-slate-700 text-sm">Kiriman ke Kantor Perusahaan</span>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className={`rounded-lg p-3 border-2 ${SEGMENTS[2].colorClasses.bg} ${SEGMENTS[2].colorClasses.border}`}>
                  <p className="text-xs font-bold text-slate-500 mb-1">기본주소 · Alamat Dasar</p>
                  <p className={`font-bold text-sm ${SEGMENTS[2].colorClasses.text}`}>경기도 성남시 분당구 판교역로 235</p>
                  <p className="text-xs text-slate-400 mt-1">→ Gedung Kakao Agit, Pangyo</p>
                </div>
                <div className="rounded-lg p-3 border-2 bg-blue-50 border-blue-300">
                  <p className="text-xs font-bold text-slate-500 mb-1">상세주소 · Alamat Detail</p>
                  <p className="font-bold text-sm text-blue-700">5층 개발팀</p>
                  <p className="text-xs text-slate-400 mt-1">→ Lantai 5, Tim Dev, atas nama Anda</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 bg-blue-50 rounded-lg px-3 py-2">
                💡 Format kantor: <strong>[Lantai] [Nama Tim/Departemen] ([Nama Anda])</strong>.
                Menulis nama Anda membantu kurir menemukan Anda di resepsi.
                Contoh: <em>3층 마케팅팀 (Budi Santoso)</em>
              </p>
            </div>
          </div>

          {/* Scenario 3 — Company Dormitory */}
          <div className="rounded-xl border-2 border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
              <span className="text-base">🏨</span>
              <span className="font-bold text-slate-700 text-sm">Asrama / Dormitori Perusahaan</span>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className={`rounded-lg p-3 border-2 ${SEGMENTS[2].colorClasses.bg} ${SEGMENTS[2].colorClasses.border}`}>
                  <p className="text-xs font-bold text-slate-500 mb-1">기본주소 · Alamat Dasar</p>
                  <p className={`font-bold text-sm ${SEGMENTS[2].colorClasses.text}`}>경기도 성남시 분당구 황새울로258번길 9</p>
                  <p className="text-xs text-slate-400 mt-1">→ Alamat gedung asrama</p>
                </div>
                <div className="rounded-lg p-3 border-2 bg-emerald-50 border-emerald-300">
                  <p className="text-xs font-bold text-slate-500 mb-1">상세주소 · Alamat Detail</p>
                  <p className="font-bold text-sm text-emerald-700">기숙사 A동 205호</p>
                  <p className="text-xs text-slate-400 mt-1">→ Dormitori, Blok A, Kamar 205</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 bg-emerald-50 rounded-lg px-3 py-2">
                💡 Format asrama: <strong>[기숙사/Dormitori] [Blok동] [Nomor Kamar호]</strong>.
                Jika tidak tahu nomor kamar persisnya, tulis setidaknya nama gedung asrama dan nama Anda.
                Contoh: <em>기숙사 (Siti Rahayu)</em>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors shadow-sm"
        >
          Cari Alamat Nyata
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export { SEGMENTS }
export type { Segment }
