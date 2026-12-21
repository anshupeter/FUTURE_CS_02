export const verdicts = ['Safe', 'Suspicious', 'Phishing'] as const
export type Verdict = (typeof verdicts)[number]
export const caps = { auth: 30, identity: 35, language: 35, URL: 40, attachment: 30 }
export type Group = keyof typeof caps
export const version = '1.0'
export const maxBytes = 2 * 1024 * 1024
export interface Rule {
  id: string
  group: Group
  weight: number
  explanation: string
  mitigation: string
  example: string
}
export interface Evidence {
  field: string
  excerpt: string
  provenance: string
}
export interface Finding extends Rule {
  evidence: Evidence[]
}
export interface Review {
  verdict: Verdict
  reason: string
  createdAt: string
}
export interface Analysis {
  subject: string
  sender: string
  completeness: string[]
  score: number
  provisionalVerdict: Verdict | 'Review required'
  findings: Finding[]
  evidence: Evidence[]
  rulesVersion: string
}
export interface Investigation extends Analysis {
  id: string
  createdAt: string
  source: string
  latestReview: Review | null
  reviews: Review[]
}
export type Summary = Pick<
  Investigation,
  'id' | 'createdAt' | 'subject' | 'sender' | 'score' | 'provisionalVerdict' | 'latestReview'
>
export interface Config {
  boundary: string
  brands: Record<string, string>
}
