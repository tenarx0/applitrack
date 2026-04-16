import { useState, useCallback, useRef } from 'react'
import {
  Briefcase, LayoutGrid, List, Download, Upload,
  Plus, X, Search,
} from 'lucide-react'
import { loadApplications, saveApplications, exportApplications, importApplications, newId, todayStr } from './utils/storage'
import { computeStats } from './utils/stats'
import StatsBar from './components/StatsBar'
import KanbanBoard from './components/KanbanBoard'
import ListView from './components/ListView'
import ApplicationModal from './components/ApplicationModal'

function useApplications() {
  const [apps, setApps] = useState(loadApplications)

  const update = useCallback(next => {
    const result = typeof next === 'function' ? next(apps) : next
    setApps(result)
    saveApplications(result)
  }, [apps])

  return [apps, update]
}

export default function App() {
  const [apps, setApps] = useApplications()
  const [view, setView] = useState('kanban')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [importError, setImportError] = useState('')
  const importRef = useRef()

  const stats = computeStats(apps)

  const filtered = apps.filter(a => {
    const q = search.toLowerCase()
    return (
      !q ||
      a.company.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q) ||
      (a.location ?? '').toLowerCase().includes(q) ||
      (a.notes ?? '').toLowerCase().includes(q)
    )
  })

  function openAdd() {
    setModal({ mode: 'add', app: null })
  }

  function openEdit(app) {
    setModal({ mode: 'edit', app })
  }

  function handleSave(data) {
    if (modal.mode === 'add') {
      const newApp = {
        ...data,
        id: newId(),
        appliedDate: data.appliedDate || todayStr(),
        lastUpdated: todayStr(),
        createdAt: Date.now(),
      }
      setApps(prev => [newApp, ...prev])
    } else {
      setApps(prev =>
        prev.map(a => a.id === data.id ? { ...data, lastUpdated: todayStr() } : a)
      )
    }
    setModal(null)
  }

  function handleDelete(id) {
    setApps(prev => prev.filter(a => a.id !== id))
    setModal(null)
  }

  function handleStatusChange(id, newStatus) {
    setApps(prev =>
      prev.map(a => a.id === id ? { ...a, status: newStatus, lastUpdated: todayStr() } : a)
    )
  }

  async function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    setImportError('')
    try {
      const data = await importApplications(file)
      setApps(prev => {
        const existingIds = new Set(prev.map(a => a.id))
        const fresh = data.filter(a => !existingIds.has(a.id))
        return [...prev, ...fresh]
      })
    } catch (err) {
      setImportError(err.message)
    }
    e.target.value = ''
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 font-sans">

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between gap-4">

          {/* Brand + Client */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
                <Briefcase size={15} className="text-white" />
              </div>
              <span className="font-semibold text-slate-800 tracking-tight">AppliTrack</span>
            </div>
            <div className="hidden md:flex items-center gap-2 pl-4 border-l border-slate-200">
              <div className="w-6 h-6 rounded-md bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                <span className="text-indigo-600 text-[10px] font-bold">HF</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 leading-none">HireFlow HR Solutions</p>
                <p className="text-[10px] text-slate-400 leading-none mt-0.5">Recruitment &amp; Talent Management</p>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-xs hidden sm:block">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search company, role, location…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-8 pl-8 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            {/* View toggle */}
            <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-0.5 mr-1">
              <button
                onClick={() => setView('kanban')}
                className={`flex items-center gap-1.5 px-2.5 h-7 text-xs rounded-md transition-all ${
                  view === 'kanban'
                    ? 'bg-white text-slate-700 shadow-sm font-medium'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <LayoutGrid size={13} />
                Board
              </button>
              <button
                onClick={() => setView('list')}
                className={`flex items-center gap-1.5 px-2.5 h-7 text-xs rounded-md transition-all ${
                  view === 'list'
                    ? 'bg-white text-slate-700 shadow-sm font-medium'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <List size={13} />
                List
              </button>
            </div>

            <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            <button
              onClick={() => importRef.current.click()}
              className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-500 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <Upload size={13} />
              <span className="hidden sm:inline">Import</span>
            </button>
            <button
              onClick={() => exportApplications(apps)}
              disabled={apps.length === 0}
              className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-500 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Download size={13} />
              <span className="hidden sm:inline">Export</span>
            </button>
            <div className="w-px h-4 bg-slate-200" />
            <button
              onClick={openAdd}
              className="flex items-center gap-1.5 px-4 h-8 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
            >
              <Plus size={13} />
              Add application
            </button>
          </div>
        </div>
      </header>

      {importError && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-2 flex items-center justify-between">
          <p className="text-xs text-red-600">{importError}</p>
          <button onClick={() => setImportError('')}>
            <X size={13} className="text-red-400 hover:text-red-600" />
          </button>
        </div>
      )}

      {/* ── Stats bar ── */}
      <div className="max-w-[1400px] mx-auto w-full px-6 pt-5 pb-1">
        <StatsBar stats={stats} total={apps.length} />
      </div>

      {/* ── Main content ── */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-4">
        {apps.length === 0 && !search ? (
          <EmptyState onAdd={openAdd} />
        ) : view === 'kanban' ? (
          <KanbanBoard
            apps={filtered}
            onEdit={openEdit}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <ListView
            apps={filtered}
            onEdit={openEdit}
            onStatusChange={handleStatusChange}
          />
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1400px] mx-auto px-6 h-11 flex items-center justify-between">
          <p className="text-[11px] text-slate-400">
            Built for <span className="text-slate-500 font-medium">HireFlow HR Solutions</span> · Job application pipeline tracker
          </p>
          <p className="text-[11px] text-slate-400">
            Developed by{' '}
            <a
              href="https://github.com/TENARX0"
              target="_blank"
              rel="noreferrer"
              className="text-indigo-500 font-medium hover:text-indigo-700 transition-colors"
            >
              @TENARX0
            </a>
          </p>
        </div>
      </footer>

      {/* ── Modal ── */}
      {modal && (
        <ApplicationModal
          mode={modal.mode}
          app={modal.app}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4">
        <Briefcase size={26} className="text-indigo-400" />
      </div>
      <h2 className="text-base font-semibold text-slate-700 mb-1">No applications yet</h2>
      <p className="text-sm text-slate-400 mb-6 max-w-xs">
        Start tracking your job search. Add your first application and watch your pipeline fill up.
      </p>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 px-5 h-9 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
      >
        <Plus size={14} />
        Add your first application
      </button>
    </div>
  )
}
