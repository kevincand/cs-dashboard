'use client'

import { AnalysisStatus } from '@/lib/types'

interface Props {
  value?: AnalysisStatus
  onChange: (
    value: AnalysisStatus
  ) => void
}

export function StatusSelect({
  value,
  onChange,
}: Props) {
  return (
    <select
      value={value || 'Pendente'}
      onChange={(e) =>
        onChange(
          e.target.value as AnalysisStatus
        )
      }
      className="
        rounded-lg
        border
        bg-white
        px-3
        py-2
        text-sm
      "
    >
      <option value="Pendente">
        Pendente
      </option>

      <option value="Analisado">
        Analisado
      </option>

      <option value="Conferido">
        Conferido
      </option>
    </select>
  )
}