import { Briefcase, TrendingUp, Award, Clock } from 'lucide-react'

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-none ${accent}`}>
        <Icon size={18} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800 leading-none">{value}</p>
        <p className="text-xs text-slate-500 mt-1">{label}</p>
        {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function StatsBar({ stats }) {
  const { total, active, interviewRate, offerRate, avgDays } = stats

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard
        icon={Briefcase}
        label="Total applications"
        value={total}
        sub={`${active} still active`}
        accent="bg-indigo-500"
      />
      <StatCard
        icon={TrendingUp}
        label="Interview rate"
        value={`${interviewRate}%`}
        sub={total > 0 ? 'of all applications' : 'No data yet'}
        accent="bg-violet-500"
      />
      <StatCard
        icon={Award}
        label="Offer rate"
        value={`${offerRate}%`}
        sub={total > 0 ? 'of all applications' : 'No data yet'}
        accent="bg-emerald-500"
      />
      <StatCard
        icon={Clock}
        label="Avg. response time"
        value={avgDays !== null ? `${avgDays}d` : '—'}
        sub={avgDays !== null ? 'days from apply to response' : 'No responses yet'}
        accent="bg-amber-500"
      />
    </div>
  )
}
