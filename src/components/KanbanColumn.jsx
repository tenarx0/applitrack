import ApplicationCard from './ApplicationCard'

export default function KanbanColumn({ status, apps, onEdit, onDragStart, onDragOver, onDrop }) {
  return (
    <div className="flex flex-col min-w-[260px] w-[260px] flex-none">
      {/* Column header */}
      <div className="flex items-center justify-between px-1 mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full`} style={{ backgroundColor: status.dot }} />
          <span className="text-xs font-semibold text-slate-700">{status.label}</span>
        </div>
        <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
          {apps.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={onDragOver}
        onDrop={e => onDrop(e, status.id)}
        className="flex-1 flex flex-col gap-2.5 min-h-[120px] rounded-xl p-2 transition-colors"
        style={{ backgroundColor: apps.length === 0 ? 'transparent' : undefined }}
      >
        {apps.length === 0 ? (
          <div className="flex-1 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-200 min-h-[80px]">
            <p className="text-[11px] text-slate-400">Drop here</p>
          </div>
        ) : (
          apps.map(app => (
            <ApplicationCard
              key={app.id}
              app={app}
              onEdit={onEdit}
              onDragStart={onDragStart}
            />
          ))
        )}
      </div>
    </div>
  )
}
