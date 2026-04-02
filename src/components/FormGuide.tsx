import { useState } from 'react'
import type { SelectedAddress } from './AddressSearch'
import { SEGMENTS } from './AddressAnatomy'
import { DocumentIcon, InfoIcon } from './icons'

const SAMPLE: Partial<SelectedAddress> = {
  zonecode: '06236',
  roadAddress: '서울특별시 강남구 테헤란로 152',
  roadAddressEnglish: '152, Teheran-ro, Gangnam-gu, Seoul',
  sido: '서울특별시',
  sigungu: '강남구',
  roadname: '테헤란로',
  buildingName: 'GangnamN Tower',
}

interface AnnotatedField {
  id: string
  label: string
  sublabel: string
  placeholder: string
  value: string
  readOnly: boolean
  tip: string
  segmentIndex: number | null
}

interface Props {
  selectedAddress: SelectedAddress | null
}

export default function FormGuide({ selectedAddress }: Props) {
  const addr = selectedAddress ?? (SAMPLE as SelectedAddress)
  const isReal = !!selectedAddress

  const basicAddress = addr.roadAddress || ''
  const [detailAddress, setDetailAddress] = useState('')

  const fields: AnnotatedField[] = [
    {
      id: 'zipcode',
      label: '우편번호',
      sublabel: 'Kode Pos',
      placeholder: '00000',
      value: addr.zonecode || '',
      readOnly: true,
      tip: 'Terisi otomatis dari hasil pencarian alamat. Korea beralih ke kode pos 5 digit sejak tahun 2015.',
      segmentIndex: null,
    },
    {
      id: 'basic',
      label: '기본주소',
      sublabel: 'Alamat Dasar',
      placeholder: 'Terisi otomatis dari hasil pencarian',
      value: basicAddress,
      readOnly: true,
      tip: 'Ini adalah alamat nama jalan (도로명주소) yang langsung dikembalikan oleh API pencarian. Anda tidak perlu — dan tidak bisa — mengetiknya sendiri di kolom ini.',
      segmentIndex: 2,
    },
    {
      id: 'detail',
      label: '상세주소',
      sublabel: 'Alamat Detail (Unit / Lantai / Suite)',
      placeholder: 'Ketik di sini: cth. 101호 (unit 101) — ganti sesuai unit/lantai Anda',
      value: detailAddress,
      readOnly: false,
      tip: 'Ketik unit spesifik Anda di sini. API tidak pernah mengembalikan bagian ini — Anda wajib mengisinya sendiri. "호" (ho) = unit/kamar. "층" (cheung) = lantai. Tidak tahu? Lihat panduan di bawah.',
      segmentIndex: 4,
    },
  ]

  const segColor = (idx: number | null) => {
    if (idx === null) return { badge: 'bg-slate-400', border: 'border-slate-300', bg: 'bg-slate-50', text: 'text-slate-700' }
    return SEGMENTS[idx].colorClasses
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 bg-violet-100 text-violet-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
          Langkah 3 · Isi Formulir
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
          Cara Mengisi Formulir Web Korea
        </h2>
        <p className="text-slate-500 text-base max-w-xl mx-auto">
          Setiap formulir pengiriman atau checkout Korea menggunakan susunan 3 kolom yang sama.
          Berikut panduan tepat apa yang harus diisi di mana.
        </p>
      </div>

      {/* Source indicator */}
      {!isReal && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
          <InfoIcon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-amber-700 text-sm">
            <strong>Menggunakan data contoh.</strong> Kembali ke Langkah 2 dan cari alamat nyata
            agar otomatis terisi di sini.
          </p>
        </div>
      )}

      {/* Mock form */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center gap-3">
          <DocumentIcon className="w-5 h-5 text-slate-400" />
          <div>
            <p className="text-sm font-bold text-slate-700">🛒 배송지 정보 · Informasi Alamat Pengiriman</p>
            <p className="text-xs text-slate-400">Formulir checkout Korea standar</p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {fields.map((field) => {
            const colors = segColor(field.segmentIndex)
            return (
              <div key={field.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <label htmlFor={field.id} className="font-bold text-slate-700 text-sm">
                      {field.label}
                    </label>
                    <span className="ml-2 text-xs text-slate-400">{field.sublabel}</span>
                  </div>
                  {field.segmentIndex !== null && (
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge} text-white shrink-0`}
                    >
                      {SEGMENTS[field.segmentIndex].label.split(' (')[0]}
                    </span>
                  )}
                </div>

                <div className="relative">
                  {field.readOnly ? (
                    <div
                      className={[
                        'w-full px-4 py-3 rounded-xl border-2 text-sm font-mono',
                        field.value
                          ? `${colors.bg} ${colors.border} ${colors.text} font-semibold`
                          : 'bg-slate-50 border-slate-200 text-slate-400',
                      ].join(' ')}
                    >
                      {field.value || field.placeholder}
                    </div>
                  ) : (
                    <input
                      id={field.id}
                      type="text"
                      value={field.value}
                      onChange={(e) => setDetailAddress(e.target.value)}
                      placeholder={field.placeholder}
                      className={[
                        'w-full px-4 py-3 rounded-xl border-2 text-sm transition-colors focus:outline-none',
                        field.value
                          ? `${colors.bg} ${colors.border} ${colors.text}`
                          : 'bg-white border-slate-300 text-slate-700',
                        'focus:border-rose-400 focus:bg-rose-50',
                      ].join(' ')}
                    />
                  )}
                  {field.readOnly && field.value && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <span className="text-xs bg-white border border-current rounded px-1.5 py-0.5 text-slate-400 font-semibold">
                        OTOMATIS
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 text-xs text-slate-500 leading-relaxed">
                  <InfoIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                  {field.tip}
                </div>
              </div>
            )
          })}

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled
              className="w-full py-3 bg-slate-200 text-slate-500 font-bold rounded-xl text-sm cursor-not-allowed"
            >
              주문 완료 · Selesaikan Pesanan (Demo Saja)
            </button>
          </div>
        </div>
      </div>

      {/* Full address preview — always visible once basic address is known */}
      {basicAddress && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="font-bold text-slate-700 text-base">📦 Alamat Lengkap untuk Pengiriman</h3>
          <div className="font-mono bg-slate-50 rounded-xl border border-slate-200 px-4 py-3 text-sm space-y-1">
            <p className="text-slate-800 font-semibold">
              [{addr.zonecode}] {basicAddress}
              {detailAddress
                ? <span className="text-rose-600">, {detailAddress}</span>
                : <span className="text-rose-400 font-bold animate-pulse">, ⚠️ [WAJIB ISI DETAIL]</span>
              }
            </p>
            {addr.roadAddressEnglish && (
              <p className="text-slate-400 text-xs">
                [{addr.zonecode}] {addr.roadAddressEnglish}
                {detailAddress
                  ? <span className="text-rose-400">, {detailAddress}</span>
                  : <span className="text-rose-300 italic">, [isi detail alamat Anda]</span>
                }
              </p>
            )}
          </div>
          {!detailAddress && (
            <div className="flex gap-2 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              <InfoIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" />
              Kolom <strong>상세주소</strong> di atas masih kosong. Isi nomor unit/lantai/kamar Anda agar paket dapat terkirim ke lokasi yang tepat.
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
              Rincian Komponen Alamat
            </p>
            <div className="flex flex-wrap gap-2 items-center">
              {[
                { label: addr.sido, segIdx: 0 },
                { label: addr.sigungu, segIdx: 1 },
                { label: addr.roadname, segIdx: 2 },
              ]
                .filter((p) => p.label)
                .map((part, i) => (
                  <span
                    key={i}
                    className={`px-2.5 py-1 rounded-lg text-sm font-semibold border ${SEGMENTS[part.segIdx].colorClasses.bg} ${SEGMENTS[part.segIdx].colorClasses.text} ${SEGMENTS[part.segIdx].colorClasses.border}`}
                  >
                    {part.label}
                  </span>
                ))}
              {detailAddress && (
                <span
                  className={`px-2.5 py-1 rounded-lg text-sm font-semibold border ${SEGMENTS[4].colorClasses.bg} ${SEGMENTS[4].colorClasses.text} ${SEGMENTS[4].colorClasses.border}`}
                >
                  {detailAddress}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAQ: Tidak tahu isi detail address */}
      <div className="bg-white rounded-2xl border-2 border-amber-200 shadow-sm p-5 space-y-4">
        <div>
          <h3 className="font-bold text-amber-800 text-lg flex items-center gap-2">
            🤔 Tidak Tahu Harus Isi Apa di Detail Alamat (상세주소)?
          </h3>
          <p className="text-slate-500 text-sm mt-1">
            Berikut panduan berdasarkan situasi Anda:
          </p>
        </div>

        <div className="space-y-3">
          {/* Scenario A — Company Office */}
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 space-y-2">
            <p className="font-bold text-blue-700 text-sm flex items-center gap-1.5">
              🏢 Kiriman ke Kantor Perusahaan
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Isi dengan lantai, nama tim/departemen, dan nama Anda agar kurir bisa meneruskan paket dari resepsi.
            </p>
            <div className="rounded-lg bg-white border border-blue-200 px-3 py-2 font-mono text-sm">
              <span className="text-blue-700 font-bold">5층 마케팅팀 (Budi Santoso)</span>
              <span className="text-slate-400 ml-2 text-xs">→ Lantai 5, Tim Marketing, Budi</span>
            </div>
            <p className="text-xs text-blue-600">
              Format: <strong>[Lantai]층 [Nama Tim] ([Nama Anda])</strong>
            </p>
          </div>

          {/* Scenario B — Company Dormitory */}
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
            <p className="font-bold text-emerald-700 text-sm flex items-center gap-1.5">
              🏨 Tinggal di Asrama / Dormitori Perusahaan
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Gunakan nama gedung asrama, blok, dan nomor kamar. Jika tidak hafal nomor kamar, setidaknya tuliskan nama gedung asrama.
            </p>
            <div className="rounded-lg bg-white border border-emerald-200 px-3 py-2 font-mono text-sm">
              <span className="text-emerald-700 font-bold">기숙사 A동 205호</span>
              <span className="text-slate-400 ml-2 text-xs">→ Dormitori, Blok A, Kamar 205</span>
            </div>
            <p className="text-xs text-emerald-600">
              Jika tidak tahu: <strong>기숙사 ([Nama Anda])</strong> sudah cukup untuk memulai.
            </p>
          </div>

          {/* Scenario C — Single house, no unit */}
          <div className="rounded-xl bg-violet-50 border border-violet-200 p-4 space-y-2">
            <p className="font-bold text-violet-700 text-sm flex items-center gap-1.5">
              🏠 Rumah Tunggal / Tidak Ada Nomor Unit
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Jika alamat Anda bukan apartemen atau kompleks (rumah standalone), kolom ini sering kali tidak relevan.
              Beberapa pilihan yang bisa digunakan:
            </p>
            <ul className="space-y-1.5 text-sm text-slate-600">
              <li className="flex gap-2">
                <span className="text-violet-500 font-bold shrink-0">→</span>
                Ketik nomor lantai (jika ada): <span className="font-mono font-bold text-violet-700"> 2층</span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet-500 font-bold shrink-0">→</span>
                Ketik nama gedung (jika ada): <span className="font-mono font-bold text-violet-700"> 기숙사</span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet-500 font-bold shrink-0">→</span>
                Biarkan kosong jika website mengizinkan (beberapa formulir tidak mewajibkan kolom ini)
              </li>
            </ul>
          </div>

          {/* Scenario D — KTP address, no unit detail */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
            <p className="font-bold text-amber-700 text-sm flex items-center gap-1.5">
              📋 Pakai Alamat di KTP tapi Tidak Tahu Nomor Unit
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Jika Anda baru pindah ke alamat baru (mis. asrama atau kos) dan belum tahu nomor kamar resminya:
            </p>
            <ul className="space-y-1.5 text-sm text-slate-600">
              <li className="flex gap-2">
                <span className="text-amber-500 font-bold shrink-0">1.</span>
                Tanyakan nomor unit/kamar ke admin gedung atau HR perusahaan
              </li>
              <li className="flex gap-2">
                <span className="text-amber-500 font-bold shrink-0">2.</span>
                Sementara, tuliskan nama gedung + nama Anda:
                <span className="font-mono font-bold text-amber-700 block ml-5">기숙사 (Siti Rahayu)</span>
              </li>
              <li className="flex gap-2">
                <span className="text-amber-500 font-bold shrink-0">3.</span>
                Konfirmasi ulang ke penerima (resepsionis/satpam) bahwa paket akan tiba atas nama Anda
              </li>
            </ul>
            <p className="text-xs text-amber-600 bg-amber-100 rounded px-2 py-1 mt-1">
              ⚠️ Tanpa nomor unit yang tepat, kurir mungkin kesulitan menemukan Anda. Usahakan melengkapi detail sebelum checkout.
            </p>
          </div>
        </div>
      </div>

      {/* Quick reference — Korean ↔ Indonesian vocabulary */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h3 className="font-bold text-slate-700 text-base">🗝️ Kamus Singkat: Istilah Alamat Korea ↔ Indonesia</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            { kr: '도로명주소', id: 'Alamat nama jalan (modern)', note: 'Format resmi sejak 2014' },
            { kr: '지번주소', id: 'Alamat nomor bidang (lama)', note: 'Mirip sistem persil lama' },
            { kr: '우편번호', id: 'Kode pos', note: '5 digit sejak 2015' },
            { kr: '기본주소', id: 'Alamat dasar', note: 'Terisi otomatis dari pencarian' },
            { kr: '상세주소', id: 'Alamat detail', note: 'Unit/lantai — isi manual' },
            { kr: '호 (호수)', id: 'Nomor unit/kamar', note: 'cth. 101호 = unit 101' },
            { kr: '층', id: 'Lantai', note: 'cth. 3층 = lantai 3' },
            { kr: '동', id: 'Gedung / blok', note: 'Dalam kompleks besar' },
            { kr: '시도 (도/시)', id: 'Provinsi / Kota Besar', note: 'Setara Provinsi Indonesia' },
            { kr: '시군구 (구/군/시)', id: 'Kabupaten / Kota', note: 'Setara Kab/Kota Indonesia' },
          ].map((item) => (
            <div key={item.kr} className="flex gap-3 bg-slate-50 rounded-lg px-3 py-2">
              <span className="font-bold text-indigo-700 text-sm shrink-0 w-28">{item.kr}</span>
              <span className="text-slate-600 text-sm">
                {item.id}
                {item.note && <span className="text-slate-400"> · {item.note}</span>}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
