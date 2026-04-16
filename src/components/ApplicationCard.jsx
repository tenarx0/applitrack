import { MapPin, ExternalLink, Calendar } from 'lucide-react'

function daysAgo(dateStr) {
  if (!dateStr) return null
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return '1 day ago'
  return `${days} days ago`
}

export default function ApplicationCard({ app, onEdit, onDragStart }) {
  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, app.id)}
      onClick={() => onEdit(app)}
      className="bg-white rounded-xl border border-slate-200 p-4 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all group select-none"
    >
      {/* Company + Role */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-800 leading-tight truncate group-hover:text-indigo-700 transition-colors">
            {app.company}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{app.role}</p>
        </div>
        {app.url && (
          <a
            href={app.url}
            target="_blank"
            rel="noreferrer"
            onClick={e => e.stopPropagation()}
            className="flex-none text-slate-300 hover:text-indigo-500 transition-colors mt-0.5"
          >
            <ExternalLink size={13} />
          </a>
        )}
      </div>

      {/* Salary */}
      {app.salary && (
        <p className="text-xs font-medium text-emerald-600 mb-2">{app.salary}</p>
      )}

      {/* Location */}
      {app.location && (
        <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-3">
          <MapPin size={10} />
          {app.location}
        </div>
      )}

      {/* Footer row */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <Calendar size={10} />
          {daysAgo(app.appliedDate)}
        </div>
        {app.recruiterName && (
          <span className="text-[10px] text-slate-400 truncate max-w-[100px]">
            {app.recruiterName}
          </span>
        )}
      </div>
    </div>
  )
}
