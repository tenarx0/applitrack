import { useState, useEffect, useRef } from 'react'
import { X, Trash2, ExternalLink } from 'lucide-react'
import { STATUSES, getStatus } from '../utils/stats'
import { todayStr } from '../utils/storage'

const inputCls =
  'w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition outline-none'

function Field({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  )
}

function blank() {
  return {
    company: '',
    role: '',
    status: 'applied',
    location: '',
    salary: '',
    appliedDate: todayStr(),
    url: '',
    recruiterName: '',
    recruiterEmail: '',
    notes: '',
  }
}

export default function ApplicationModal({ mode, app, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(mode === 'edit' && app ? { ...app } : blank())
  const [errors, setErrors] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const overlayRef = useRef()

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: '' }))
  }

  function validate() {
    const e = {}
    if (!form.company.trim()) e.company = 'Required'
    if (!form.role.trim()) e.role = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSave() {
    if (validate()) onSave(form)
  }

  function handleOverlayClick(e) {
    if (e.target === overlayRef.current) onClose()
  }

  const currentStatus = getStatus(form.status)

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-800">
              {mode === 'add' ? 'Add application' : 'Edit application'}
            </h2>
            {mode === 'edit' && app && (
              <p className="text-xs text-slate-400 mt-0.5">{app.company} — {app.role}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-5">

            {/* Company + Role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Company" required>
                <input
                  className={inputCls}
                  placeholder="e.g. Google"
                  value={form.company}
                  onChange={e => set('company', e.target.value)}
                  autoFocus
                />
                {errors.company && <p className="text-[11px] text-red-400">{errors.company}</p>}
              </Field>
              <Field label="Job title" required>
                <input
                  className={inputCls}
                  placeholder="e.g. Frontend Engineer"
                  value={form.role}
                  onChange={e => set('role', e.target.value)}
                />
                {errors.role && <p className="text-[11px] text-red-400">{errors.role}</p>}
              </Field>
            </div>

            {/* Status */}
            <Field label="Status">
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => set('status', s.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      form.status === s.id
                        ? `${s.badge} border-current`
                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: s.dot }}
                    />
                    {s.label}
                  </button>
                ))}
              </div>
            </Field>

            {/* Location + Salary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Location">
                <input
                  className={inputCls}
                  placeholder="e.g. Cairo, Egypt / Remote"
                  value={form.location}
                  onChange={e => set('location', e.target.value)}
                />
              </Field>
              <Field label="Salary range">
                <input
                  className={inputCls}
                  placeholder="e.g. $80k – $100k / year"
                  value={form.salary}
                  onChange={e => set('salary', e.target.value)}
                />
              </Field>
            </div>

            {/* Date + URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Date applied">
                <input
                  type="date"
                  className={inputCls}
                  value={form.appliedDate}
                  onChange={e => set('appliedDate', e.target.value)}
                />
              </Field>
              <Field label="Job posting URL">
                <div className="relative">
                  <input
                    className={`${inputCls} pr-8`}
                    placeholder="https://…"
                    value={form.url}
                    onChange={e => set('url', e.target.value)}
                  />
                  {form.url && (
                    <a
                      href={form.url}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </Field>
            </div>

            {/* Recruiter info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Recruiter name">
                <input
                  className={inputCls}
                  placeholder="e.g. Sara Ahmed"
                  value={form.recruiterName}
                  onChange={e => set('recruiterName', e.target.value)}
                />
              </Field>
              <Field label="Recruiter email">
                <input
                  type="email"
                  className={inputCls}
                  placeholder="sara@company.com"
                  value={form.recruiterEmail}
                  onChange={e => set('recruiterEmail', e.target.value)}
                />
              </Field>
            </div>

            {/* Notes */}
            <Field label="Notes">
              <textarea
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition resize-none outline-none"
                rows={4}
                placeholder="Interview notes, key contacts, next steps, deadlines…"
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
              />
            </Field>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50">
          <div>
            {mode === 'edit' && (
              <button
                onClick={() => {
                  if (confirmDelete) {
                    onDelete(app.id)
                  } else {
                    setConfirmDelete(true)
                    setTimeout(() => setConfirmDelete(false), 3000)
                  }
                }}
                className={`flex items-center gap-1.5 px-3 h-8 text-xs rounded-lg transition-colors ${
                  confirmDelete
                    ? 'bg-red-100 text-red-600 border border-red-300'
                    : 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                }`}
              >
                <Trash2 size={13} />
                {confirmDelete ? 'Confirm delete' : 'Delete'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 h-8 text-xs text-slate-500 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 h-8 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
            >
              {mode === 'add' ? 'Add application' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
