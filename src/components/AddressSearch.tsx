import { useState } from 'react'
import DaumPostcode, { type Address } from 'react-daum-postcode'
import { SearchIcon, ArrowRightIcon, MapPinIcon, GlobeIcon } from './icons'

export type SelectedAddress = Address

interface Props {
  onAddressSelect: (address: SelectedAddress) => void
  selectedAddress: SelectedAddress | null
  onNext: () => void
}

export default function AddressSearch({ onAddressSelect, selectedAddress, onNext }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const handleComplete = (data: Address) => {
    onAddressSelect(data)
    setIsOpen(false)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
          Langkah 2 · Pencarian Langsung
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">Cari Alamat Korea</h2>
        <p className="text-slate-500 text-base max-w-xl mx-auto">
          Gunakan pencarian alamat resmi Kakao — sama seperti yang dipakai di semua website besar Korea —
          untuk menemukan alamat mana saja di Korea.
        </p>
      </div>

      {/* Address system explainer */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-teal-200 p-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
              🛣️
            </span>
            <h3 className="font-bold text-slate-700">Nama Jalan (도로명주소)</h3>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed">
            Sistem resmi <strong>berbasis nama jalan</strong> yang berlaku sejak 2014.
            Seperti "Jl. Sudirman No. 123" di Indonesia — gunakan ini untuk formulir pemerintah
            dan pengiriman paket.
          </p>
          <div className="font-mono text-xs bg-teal-50 text-teal-700 rounded-lg px-3 py-2">
            서울 강남구 테헤란로 152
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
              🗺️
            </span>
            <h3 className="font-bold text-slate-700">Nomor Bidang (지번주소)</h3>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed">
            Sistem lama <strong>berbasis nomor bidang tanah</strong> yang masih dipakai untuk
            dokumen legal tertentu. Nomornya tidak berurutan seperti nomor jalan — bisa tampak
            acak bagi orang awam.
          </p>
          <div className="font-mono text-xs bg-amber-50 text-amber-700 rounded-lg px-3 py-2">
            서울 강남구 역삼동 736
          </div>
        </div>
      </div>

      {/* Search trigger */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 space-y-5">
          {/* DO / DON'T callout */}
          <div className="rounded-xl bg-indigo-50 border-2 border-indigo-200 p-4 space-y-3">
            <p className="font-bold text-indigo-800 text-sm flex items-center gap-2">
              ⚠️ Penting: Yang Harus Dicari
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-lg bg-white border-2 border-emerald-300 p-3 space-y-1">
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">✅ Cari ini</p>
                <p className="font-mono text-sm font-bold text-emerald-800">테헤란로 152</p>
                <p className="text-xs text-slate-500 leading-snug">
                  Nama jalan + nomor gedung saja.<br />
                  Ini adalah <strong>Alamat Dasar</strong>.
                </p>
              </div>
              <div className="rounded-lg bg-white border-2 border-red-300 p-3 space-y-1">
                <p className="text-xs font-bold text-red-600 uppercase tracking-wider">❌ Jangan ini</p>
                <p className="font-mono text-sm font-bold text-red-700 line-through">테헤란로 152, 101호</p>
                <p className="text-xs text-slate-500 leading-snug">
                  Jangan masukkan nomor unit/kamar.<br />
                  Nomor unit diisi <strong>di Langkah 3</strong>.
                </p>
              </div>
            </div>
            <p className="text-xs text-indigo-700 bg-indigo-100 rounded-lg px-3 py-2">
              🔍 Pencarian ini hanya untuk menemukan <strong>gedung / lokasi</strong>.
              Nomor unit, lantai, atau kamar (상세주소) akan Anda isi sendiri di formulir berikutnya.
            </p>
          </div>

          {/* Search button */}
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 mx-auto">
              <SearchIcon className="w-7 h-7 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-700 text-lg">Temukan Alamat Korea Mana Saja</h3>
              <p className="text-slate-400 text-sm mt-1">
                Coba ketik dalam Hangul (mis. 강남구) atau Latin (mis. Gangnam)
              </p>
            </div>
            <button
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors shadow-sm text-base"
            >
              <SearchIcon className="w-4 h-4" />
              Buka Pencarian Alamat
            </button>
          </div>
        </div>

        {/* Daum Postcode popup (inline) */}
        {isOpen && (
          <div className="border-t border-slate-200">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
              <span className="text-sm font-semibold text-slate-600">
                🔍 Pencarian Alamat Kakao
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none font-bold px-2"
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>
            <DaumPostcode
              onComplete={handleComplete}
              autoClose={false}
              style={{ width: '100%', height: 460 }}
            />
          </div>
        )}
      </div>

      {/* Results */}
      {selectedAddress && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-700 text-lg flex items-center gap-2">
            <MapPinIcon className="w-5 h-5 text-emerald-500" />
            Hasil Pencarian
          </h3>

          {/* Road Name result */}
          <div className="bg-white rounded-2xl border-2 border-teal-300 shadow-sm overflow-hidden">
            <div className="bg-teal-50 border-b border-teal-200 px-5 py-3 flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-200 rounded-full px-2.5 py-0.5">
                Resmi · 도로명주소 (Nama Jalan)
              </span>
              <span className="text-xs text-teal-600 ml-auto">Direkomendasikan untuk semua keperluan</span>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                  Korea (Hangul)
                </p>
                <p className="font-bold text-slate-800 text-lg leading-snug">
                  [{selectedAddress.zonecode}] {selectedAddress.roadAddress}
                </p>
              </div>
              {selectedAddress.roadAddressEnglish && (
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-1">
                    <GlobeIcon className="w-3 h-3" />
                    Latin / Romanisasi
                  </p>
                  <p className="text-slate-600 leading-snug">
                    [{selectedAddress.zonecode}] {selectedAddress.roadAddressEnglish}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Jibun result */}
          {selectedAddress.jibunAddress && (
            <div className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm overflow-hidden">
              <div className="bg-amber-50 border-b border-amber-200 px-5 py-3 flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-200 rounded-full px-2.5 py-0.5">
                  Format Lama · 지번주소 (Nomor Bidang)
                </span>
                <span className="text-xs text-amber-600 ml-auto">Legal / historis</span>
              </div>
              <div className="p-5 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                    Korea (Hangul)
                  </p>
                  <p className="font-medium text-slate-700 leading-snug">
                    [{selectedAddress.zonecode}] {selectedAddress.jibunAddress}
                  </p>
                </div>
                {selectedAddress.jibunAddressEnglish && (
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-1">
                      <GlobeIcon className="w-3 h-3" />
                      Latin / Romanisasi
                    </p>
                    <p className="text-slate-500 leading-snug text-sm">
                      [{selectedAddress.zonecode}] {selectedAddress.jibunAddressEnglish}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Parsed fields */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-5 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Komponen Alamat (Terurai)
              </p>
            </div>
            <div className="p-5">
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { label: '우편번호 · Kode Pos', value: selectedAddress.zonecode, color: 'text-slate-700' },
                  { label: '시도 · Provinsi/Kota', value: selectedAddress.sido, color: 'text-indigo-700' },
                  { label: '시군구 · Kabupaten/Kota', value: selectedAddress.sigungu, color: 'text-sky-700' },
                  { label: '도로명 · Nama Jalan', value: selectedAddress.roadname, color: 'text-teal-700' },
                  ...(selectedAddress.buildingName
                    ? [{ label: '건물명 · Nama Gedung', value: selectedAddress.buildingName, color: 'text-slate-700' }]
                    : []),
                  ...(selectedAddress.apartment === 'Y'
                    ? [{ label: '아파트 · Kompleks Apartemen', value: 'Ya', color: 'text-emerald-700' }]
                    : []),
                ].map((field) => (
                  <div
                    key={field.label}
                    className="flex items-start gap-3 bg-slate-50 rounded-lg px-3 py-2.5"
                  >
                    <div>
                      <p className="text-xs text-slate-400 leading-none mb-0.5">{field.label}</p>
                      <p className={`font-semibold text-sm ${field.color}`}>{field.value || '—'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="flex justify-end">
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors shadow-sm"
            >
              Lihat Cara Mengisi Formulir
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
