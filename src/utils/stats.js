export const STATUSES = [
  {
    id: 'applied',
    label: 'Applied',
    color: 'blue',
    dot: '#3b82f6',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-700',
    header: 'bg-blue-500',
  },
  {
    id: 'screening',
    label: 'Screening',
    color: 'amber',
    dot: '#f59e0b',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-700',
    header: 'bg-amber-400',
  },
  {
    id: 'interview',
    label: 'Interview',
    color: 'violet',
    dot: '#8b5cf6',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    badge: 'bg-violet-100 text-violet-700',
    header: 'bg-violet-500',
  },
  {
    id: 'offer',
    label: 'Offer',
    color: 'emerald',
    dot: '#10b981',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-700',
    header: 'bg-emerald-500',
  },
  {
    id: 'rejected',
    label: 'Rejected',
    color: 'red',
    dot: '#ef4444',
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-700',
    header: 'bg-red-400',
  },
  {
    id: 'withdrawn',
    label: 'Withdrawn',
    color: 'slate',
    dot: '#94a3b8',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    badge: 'bg-slate-100 text-slate-600',
    header: 'bg-slate-400',
  },
]

export function getStatus(id) {
  return STATUSES.find(s => s.id === id) ?? STATUSES[0]
}

export function computeStats(apps) {
  const total = apps.length
  const active = apps.filter(a => !['rejected', 'withdrawn'].includes(a.status)).length
  const interviews = apps.filter(a => ['interview', 'offer'].includes(a.status)).length
  const offers = apps.filter(a => a.status === 'offer').length

  const interviewRate = total > 0 ? Math.round((interviews / total) * 100) : 0
  const offerRate = total > 0 ? Math.round((offers / total) * 100) : 0

  // Average days from appliedDate to first status change beyond 'applied'
  const responded = apps.filter(a => a.status !== 'applied' && a.appliedDate && a.lastUpdated)
  let avgDays = null
  if (responded.length > 0) {
    const totalDays = responded.reduce((sum, a) => {
      const diff = new Date(a.lastUpdated) - new Date(a.appliedDate)
      return sum + Math.max(0, Math.round(diff / 86400000))
    }, 0)
    avgDays = Math.round(totalDays / responded.length)
  }

  return { total, active, interviewRate, offerRate, avgDays }
}
