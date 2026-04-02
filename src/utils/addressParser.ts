// ---------------------------------------------------------------------------
// Korean Address Parser — client-side, no external API required
// Parses a raw Korean address string and returns structured data + issues.
// ---------------------------------------------------------------------------

export type AddressFormat = 'road' | 'jibun' | 'unknown'
export type IssueSeverity = 'error' | 'warning' | 'info'

export interface Issue {
  code: string
  severity: IssueSeverity
  message: string
  suggestion: string
}

export interface ParseResult {
  raw: string
  format: AddressFormat
  postalCode: string | null
  sido: string | null       // province / metro city
  sigungu: string | null    // district / county
  roadOrDong: string | null // road name (road format) or 동 name (jibun)
  buildingNumber: string | null
  detail: string | null     // unit / floor / room
  basicAddress: string      // reconstructed 기본주소
  issues: Issue[]
  confidence: 'high' | 'medium' | 'low'
}

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------

const SIDO_PATTERNS: { pattern: RegExp; canonical: string }[] = [
  { pattern: /서울특별시|서울시|서울/, canonical: '서울특별시' },
  { pattern: /부산광역시|부산시|부산/, canonical: '부산광역시' },
  { pattern: /대구광역시|대구시|대구/, canonical: '대구광역시' },
  { pattern: /인천광역시|인천시|인천/, canonical: '인천광역시' },
  { pattern: /광주광역시|광주시|광주/, canonical: '광주광역시' },
  { pattern: /대전광역시|대전시|대전/, canonical: '대전광역시' },
  { pattern: /울산광역시|울산시|울산/, canonical: '울산광역시' },
  { pattern: /세종특별자치시|세종시|세종/, canonical: '세종특별자치시' },
  { pattern: /경기도|경기/, canonical: '경기도' },
  { pattern: /강원특별자치도|강원도|강원/, canonical: '강원도' },
  { pattern: /충청북도|충북/, canonical: '충청북도' },
  { pattern: /충청남도|충남/, canonical: '충청남도' },
  { pattern: /전라북도|전북특별자치도|전북/, canonical: '전라북도' },
  { pattern: /전라남도|전남/, canonical: '전라남도' },
  { pattern: /경상북도|경북/, canonical: '경상북도' },
  { pattern: /경상남도|경남/, canonical: '경상남도' },
  { pattern: /제주특별자치도|제주도|제주/, canonical: '제주특별자치도' },
]

// Road-name keywords — simple: 테헤란로 152, 봉은사로 524
const SIMPLE_ROAD_RE = /[\uAC00-\uD7A3]+(?:로|길|대로)\s*\d+/
// Branch road: 한천로123가길, 도산대로13길, 봉은사로524번길
const BRANCH_ROAD_RE = /[\uAC00-\uD7A3]+(?:로|대로)\d+[가나다라마바사아자차카타파하번]*길\s*\d+/
// Combined: branch roads take priority
const ROAD_NAME_RE = new RegExp(
  BRANCH_ROAD_RE.source + '|' + SIMPLE_ROAD_RE.source
)
// Jibun (land-lot) keywords — 동 followed by number, or 번지
const JIBUN_RE = /[\uAC00-\uD7A3]+동\s+\d+|\d+번지|\d+-\d+번지?/
// Detail unit patterns
const DETAIL_UNIT_RE = /\d+호|\d+층|[A-Za-z동]\s*\d+호/
// Postal code: 5-digit, optionally in brackets
const POSTAL_RE = /\[?(\d{5})\]?/
// Old 6-digit postal code
const OLD_POSTAL_RE = /\b\d{3}-\d{3}\b|\b\d{6}\b/
// District patterns — no \b, Korean chars aren't \w in JS regex
const SIGUNGU_RE = /[\uAC00-\uD7A3]+(구|군|시)/
// English-dominant detection (3+ consecutive ASCII letters)
const ENGLISH_RE = /[A-Za-z]{3,}/g

// ---------------------------------------------------------------------------
// Main parser
// ---------------------------------------------------------------------------

export function parseKoreanAddress(raw: string): ParseResult {
  const input = raw.trim()
  const issues: Issue[] = []

  // --- Postal code ---
  let postalCode: string | null = null
  let workingText = input

  const postalMatch = POSTAL_RE.exec(workingText)
  if (postalMatch) {
    postalCode = postalMatch[1]
    // Remove the postal code (with surrounding brackets/spaces) from working text
    workingText = workingText.replace(/\[?\d{5}\]?\s*/, '').trim()
  } else {
    const oldPostal = OLD_POSTAL_RE.exec(workingText)
    if (oldPostal) {
      issues.push({
        code: 'OLD_POSTAL_CODE',
        severity: 'warning',
        message: 'Kode pos lama (6 digit) terdeteksi',
        suggestion: 'Korea menggunakan kode pos 5 digit sejak 2015. Gunakan Kakao Postcode untuk mendapatkan kode pos terbaru.',
      })
      workingText = workingText.replace(OLD_POSTAL_RE, '').trim()
    } else {
      issues.push({
        code: 'MISSING_POSTAL_CODE',
        severity: 'info',
        message: 'Kode pos (우편번호) tidak ditemukan',
        suggestion: 'Kode pos biasanya diisi otomatis oleh fitur pencarian alamat. Gunakan "Cari Alamat" (Langkah 2) untuk mendapatkan kode pos yang tepat.',
      })
    }
  }

  // --- English/Romanized detection ---
  const englishMatches = workingText.match(ENGLISH_RE) ?? []
  const koreanChars = (workingText.match(/[\uAC00-\uD7A3]/g) ?? []).length
  const isEnglishDominant =
    englishMatches.length > 0 &&
    englishMatches.join('').length > koreanChars * 0.5

  if (isEnglishDominant) {
    issues.push({
      code: 'ENGLISH_FORMAT',
      severity: 'error',
      message: 'Alamat dalam format Inggris/Romanisasi terdeteksi',
      suggestion:
        'Website Korea hanya menerima alamat dalam huruf Korea (Hangul). Gunakan fitur Cari Alamat (Langkah 2) untuk mendapatkan alamat Korea yang benar.',
    })
    return {
      raw: input,
      format: 'unknown',
      postalCode,
      sido: null,
      sigungu: null,
      roadOrDong: null,
      buildingNumber: null,
      detail: null,
      basicAddress: '',
      issues,
      confidence: 'low',
    }
  }

  // --- Province (시도) ---
  let sido: string | null = null
  for (const { pattern, canonical } of SIDO_PATTERNS) {
    if (pattern.test(workingText)) {
      sido = canonical
      break
    }
  }
  if (!sido) {
    issues.push({
      code: 'NO_SIDO',
      severity: 'error',
      message: 'Nama provinsi / kota besar tidak ditemukan',
      suggestion:
        'Alamat Korea harus dimulai dengan nama provinsi atau kota besar (시도) seperti 서울특별시, 경기도, 부산광역시, dll. Cek kembali apakah provinsi sudah disertakan.',
    })
  }

  // --- District (시군구) ---
  let sigungu: string | null = null
  const sigunguMatch = SIGUNGU_RE.exec(workingText)
  if (sigunguMatch) {
    sigungu = sigunguMatch[0]
  } else {
    issues.push({
      code: 'NO_SIGUNGU',
      severity: 'warning',
      message: 'Nama kecamatan/kabupaten (시군구) tidak ditemukan',
      suggestion:
        'Biasanya terdapat nama 구, 군, atau 시 setelah nama provinsi. Contoh: 강남구, 수원시.',
    })
  }

  // --- Address format detection (road vs jibun) ---
  const isRoad = ROAD_NAME_RE.test(workingText)
  const isJibun = !isRoad && JIBUN_RE.test(workingText)
  const format: AddressFormat = isRoad ? 'road' : isJibun ? 'jibun' : 'unknown'

  if (format === 'jibun') {
    issues.push({
      code: 'JIBUN_FORMAT',
      severity: 'info',
      message: 'Format alamat lama (지번주소 / nomor bidang tanah) terdeteksi',
      suggestion:
        'Alamat ini menggunakan sistem lama berbasis nomor bidang tanah. Masih diterima di banyak platform Korea, tapi format jalan (도로명주소) lebih disarankan. Gunakan Kakao Postcode untuk mendapatkan alamat jalan yang setara.',
    })
  } else if (format === 'unknown' && !isEnglishDominant && workingText.length > 5) {
    issues.push({
      code: 'FORMAT_UNCLEAR',
      severity: 'warning',
      message: 'Format alamat tidak dapat ditentukan',
      suggestion:
        'Pastikan alamat menyertakan nama jalan (cth. 테헤란로 152) atau nomor bidang (cth. 역삼동 736).',
    })
  }

  // --- Extract road name and building number ---
  let roadOrDong: string | null = null
  let buildingNumber: string | null = null

  if (isRoad) {
    // Try branch road first: 한천로123가길 6 → road=한천로123가길, building=6
    const branchMatch = /([\uAC00-\uD7A3]+(?:로|대로)\d+[가나다라마바사아자차카타파하번]*길)\s*(\d+(?:-\d+)?)/.exec(workingText)
    if (branchMatch) {
      roadOrDong = branchMatch[1]
      buildingNumber = branchMatch[2]
    } else {
      // Simple road: 테헤란로 152 → road=테헤란로, building=152
      const roadMatch = /([\uAC00-\uD7A3]+(?:로|길|대로))\s*(\d+(?:-\d+)?)/.exec(workingText)
      if (roadMatch) {
        roadOrDong = roadMatch[1]
        buildingNumber = roadMatch[2]
      }
    }
  } else if (isJibun) {
    const dongMatch = /([\uAC00-\uD7A3]+동)/.exec(workingText)
    if (dongMatch) roadOrDong = dongMatch[1]
    const numMatch = /(\d+(?:-\d+)?)번지?/.exec(workingText) ??
      /[\uAC00-\uD7A3]+동\s+(\d+(?:-\d+)?)/.exec(workingText)
    if (numMatch) buildingNumber = numMatch[1]
  }

  // --- Detail address extraction ---
  // Split on comma or space before 상세주소 indicators
  let detail: string | null = null
  let basicCandidate = workingText

  // If comma-separated, treat the part after the first comma as potential detail
  const commaIdx = workingText.indexOf(',')
  if (commaIdx > -1) {
    const afterComma = workingText.slice(commaIdx + 1).trim()
    if (DETAIL_UNIT_RE.test(afterComma)) {
      detail = afterComma
      basicCandidate = workingText.slice(0, commaIdx).trim()
    } else {
      // Check if afterComma is just repeated location info (province/district)
      const isRedundantLocation =
        SIDO_PATTERNS.some((p) => p.pattern.test(afterComma)) ||
        SIGUNGU_RE.test(afterComma)
      if (isRedundantLocation) {
        issues.push({
          code: 'REDUNDANT_SUFFIX',
          severity: 'warning',
          message: 'Informasi lokasi berulang di akhir alamat',
          suggestion:
            `Bagian setelah koma ("${afterComma}") adalah pengulangan komponen yang sudah ada di awal alamat. Hapus bagian ini — cukup gunakan bagian sebelum koma sebagai alamat dasar.`,
        })
        // Strip the redundant suffix
        basicCandidate = workingText.slice(0, commaIdx).trim()
      }
    }
  }

  // If no comma but has detail-like tokens at the end
  if (!detail) {
    const detailMatch = DETAIL_UNIT_RE.exec(workingText)
    if (detailMatch) {
      // Heuristic: if detail token is not immediately after building number, flag it
      const detailIdx = detailMatch.index
      const roadMatch = ROAD_NAME_RE.exec(workingText)
      const jibunMatch = JIBUN_RE.exec(workingText)
      const structureEnd = Math.max(
        roadMatch ? roadMatch.index + roadMatch[0].length : 0,
        jibunMatch ? jibunMatch.index + jibunMatch[0].length : 0
      )

      if (detailIdx > structureEnd + 1) {
        detail = detailMatch[0]
        basicCandidate = workingText.slice(0, detailIdx).trim()
        issues.push({
          code: 'DETAIL_NOT_SEPARATED',
          severity: 'warning',
          message: '상세주소(호/층)가 기본주소와 분리되지 않은 것 같습니다',
          suggestion:
            '플랫폼 양식에서 기본주소와 상세주소는 별도 칸에 입력합니다. 아래 분석 결과를 참고하세요.',
        })
      }
    }
  }

  // --- Missing detail — info only (not all buildings have units) ---
  if (!detail) {
    const isRoadAddress = isRoad && sido !== null && sigungu !== null
    if (isRoadAddress) {
      issues.push({
        code: 'NO_DETAIL',
        severity: 'info',
        message: 'Nomor unit / lantai (상세주소) tidak terdeteksi',
        suggestion:
          'Jika ini apartemen, kos, atau asrama: tambahkan nomor unit (호), lantai (층), atau blok (동). Jika rumah mandiri (단독주택) atau gedung tunggal: kolom ini bisa dikosongkan atau diisi "해당없음".',
      })
    }
  }

  // --- Reconstruct basic address ---
  // Strip postal code prefix from basicCandidate
  const basicAddress = basicCandidate.replace(/^\[?\d{5}\]?\s*/, '').trim()

  // --- Confidence score ---
  const errorCount = issues.filter((i) => i.severity === 'error').length
  const warnCount = issues.filter((i) => i.severity === 'warning').length
  const confidence =
    errorCount > 0 ? 'low' : warnCount > 1 ? 'medium' : 'high'

  return {
    raw: input,
    format,
    postalCode,
    sido,
    sigungu,
    roadOrDong,
    buildingNumber,
    detail,
    basicAddress,
    issues,
    confidence,
  }
}
