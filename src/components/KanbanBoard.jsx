import { useRef } from 'react'
import { STATUSES } from '../utils/stats'
import KanbanColumn from './KanbanColumn'

export default function KanbanBoard({ apps, onEdit, onStatusChange }) {
  const dragId = useRef(null)

  function handleDragStart(e, id) {
    dragId.current = id
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  function handleDrop(e, statusId) {
    e.preventDefault()
    if (dragId.current) {
      onStatusChange(dragId.current, statusId)
      dragId.current = null
    }
  }

  return (
    <div className="overflow-x-auto pb-6">
      <div className="flex gap-4 min-w-max">
        {STATUSES.map(status => (
          <KanbanColumn
            key={status.id}
            status={status}
            apps={apps.filter(a => a.status === status.id)}
            onEdit={onEdit}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        ))}
      </div>
    </div>
  )
}
