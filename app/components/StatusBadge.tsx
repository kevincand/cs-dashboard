import { getStatusColor } from '@/lib/helpers'

interface Props {
  status?: string
}

export function StatusBadge({
  status,
}: Props) {
  return (
    <div
      className={`
        inline-flex
        rounded-full
        border
        px-3
        py-1
        text-xs
        font-medium
        ${getStatusColor(status)}
      `}
    >
      {status || 'Pendente'}
    </div>
  )
}