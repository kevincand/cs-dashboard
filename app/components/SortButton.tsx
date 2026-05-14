import { ArrowDownAZ, ArrowUpZA } from 'lucide-react'
import { SortDirection } from '@/lib/types'

interface Props {
  label: string
  active: boolean
  direction: SortDirection
  onClick: () => void
}

export function SortButton({
  label,
  active,
  direction,
  onClick,
}: Props) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 font-medium"
    >
      {label}

      {active &&
        (direction === 'asc' ? (
          <ArrowDownAZ size={14} />
        ) : (
          <ArrowUpZA size={14} />
        ))}
    </button>
  )
}