const EDGE_FUNCTION_URL =
  'https://xceayqsieqtyhbsukaof.supabase.co/functions/v1/analyze-address'

export interface AIIssue {
  severity: 'error' | 'warning' | 'info'
  code: string
  message: string
  suggestion: string
}

export interface AIComponents {
  postalCode: string | null
  sido: string | null
  sigungu: string | null
  roadName: string | null
  buildingNumber: string | null
  detail: string | null
}

export interface AIAnalysisResult {
  isValid: boolean
  confidence: 'high' | 'medium' | 'low'
  format: 'road' | 'jibun' | 'unknown'
  correctedAddress: string | null
  components: AIComponents
  issues: AIIssue[]
  explanation: string
}

export async function analyzeAddressWithAI(
  address: string
): Promise<AIAnalysisResult> {
  const res = await fetch(EDGE_FUNCTION_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Edge function error ${res.status}: ${body}`)
  }

  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data as AIAnalysisResult
}
