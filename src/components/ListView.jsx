import { useState } from 'react'
import { ChevronUp, ChevronDown, ChevronsUpDown, ExternalLink, MapPin } from 'lucide-react'
import { STATUSES, getStatus } from '../utils/stats'

function StatusBadge({ statusId }) {
  const s = getStatus(statusId)
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${s.badge}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.dot }} />
      {s.label}
    </span>
  )
}

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col) return <ChevronsUpDown size={12} className="text-slate-300" />
  return sortDir === 'asc'
    ? <ChevronUp size={12} className="text-indigo-500" />
    : <ChevronDown size={12} className="text-indigo-500" />
}

export default function ListView({ apps, onEdit, onStatusChange }) {
  const [sortCol, setSortCol] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')

  function toggleSort(col) {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortCol(col)
      setSortDir('desc')
    }
  }

  const sorted = [...apps].sort((a, b) => {
    let av = a[sortCol] ?? ''
    let bv = b[sortCol] ?? ''
    if (sortCol === 'createdAt') { av = a.createdAt ?? 0; bv = b.createdAt ?? 0 }
    if (typeof av === 'string') av = av.toLowerCase()
    if (typeof bv === 'string') bv = bv.toLowerCase()
    if (av < bv) return sortDir === 'asc' ? -1 : 1
    if (av > bv) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  const ThCell = ({ col, label }) => (
    <th
      className="text-left px-4 py-2.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 select-none whitespace-nowrap"
      onClick={() => toggleSort(col)}
    >
      <div className="flex items-center gap-1">
        {label}
        <SortIcon col={col} sortCol={sortCol} sortDir={sortDir} />
      </div>
    </th>
  )

  if (sorted.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
        <p className="text-sm text-slate-400">No applications match your search.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <ThCell col="company" label="Company" />
              <ThCell col="role" label="Role" />
              <ThCell col="status" label="Status" />
              <ThCell col="location" label="Location" />
              <ThCell col="salary" label="Salary" />
              <ThCell col="appliedDate" label="Applied" />
              <ThCell col="lastUpdated" label="Updated" />
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map(app => (
              <tr
                key={app.id}
                className="hover:bg-slate-50 transition-colors cursor-pointer group"
                onClick={() => onEdit(app)}
              >
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
                    {app.company}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-slate-600">{app.role}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={app.status}
                    onChange={e => { e.stopPropagation(); onStatusChange(app.id, e.target.value) }}
                    onClick={e => e.stopPropagation()}
                    className="text-xs border-0 bg-transparent outline-none cursor-pointer"
                  >
                    {STATUSES.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  {app.location && (
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={11} />
                      {app.location}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  {app.salary && (
                    <span className="text-xs font-medium text-emerald-600">{app.salary}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                  {app.appliedDate ?? '—'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                  {app.lastUpdated ?? '—'}
                </td>
                <td className="px-4 py-3">
                  {app.url && (
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="text-slate-300 hover:text-indigo-500 transition-colors"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
