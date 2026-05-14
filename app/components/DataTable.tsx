'use client'

import { Copy } from 'lucide-react'
import {
  copyErrorMessage,
  hasError,
} from '@/lib/helpers'
import {
  NiraRecord,
  SortDirection,
  SortKey,
} from '@/lib/types'
import { SortButton } from './SortButton'

interface Props {
  data: NiraRecord[]
  sortKey: SortKey
  sortDirection: SortDirection
  onSort: (key: SortKey) => void
}

export function DataTable({
  data,
  sortKey,
  sortDirection,
  onSort,
}: Props) {
  return (
    <div className="hidden overflow-auto rounded-2xl border lg:block">
      <table className="min-w-full text-sm">
        <thead className="bg-neutral-100">
          <tr>
            {Object.keys(data[0]).map((key) => (
              <th
                key={key}
                className="border-b px-4 py-3 text-left"
              >
                <SortButton
                  label={key}
                  active={sortKey === key}
                  direction={sortDirection}
                  onClick={() =>
                    onSort(key as SortKey)
                  }
                />
              </th>
            ))}

            <th className="px-4 py-3">
              Ações
            </th>
          </tr>
        </thead>

        <tbody>
          {data.map((record, index) => {
            const error = hasError(record)

            return (
              <tr
                key={index}
                className={
                  error
                    ? 'border-b border-red-200 bg-red-50'
                    : 'border-b'
                }
              >
                {Object.values(record).map(
                  (value, idx) => (
                    <td
                      key={idx}
                      className="px-4 py-3"
                    >
                      {String(value)}
                    </td>
                  )
                )}

                <td className="px-4 py-3">
                  {error && (
                    <button
                      onClick={() =>
                        copyErrorMessage(record)
                      }
                      className="flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-red-600 hover:bg-red-100"
                    >
                      <Copy size={16} />
                      Copiar
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}   