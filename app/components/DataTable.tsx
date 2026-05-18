'use client'

import { Copy, Trash2 } from 'lucide-react'
import {
  copyErrorMessage,
  getStatusColor,
  hasError,
} from '@/lib/helpers'
import {
  NiraRecord,
  SortDirection,
  SortKey,
} from '@/lib/types'
import { SortButton } from './SortButton'
import { StatusSelect } from './StatusSelect'


interface Props {
  data: NiraRecord[]
  sortKey: SortKey
  sortDirection: SortDirection
  onSort: (key: SortKey) => void
  onDelete: (name: string) => void
  onFilterSample: (sample: string) => void
  onStatusChange: (
    name: string,
    status: any
  ) => void
}

export function DataTable({
  data,
  sortKey,
  sortDirection,
  onSort,
  onDelete,
  onFilterSample,
  onStatusChange,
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
              Status
            </th>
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
                    getStatusColor(record.status, error)
                }
              >
                {Object.values(record).map(
                  (value, idx) => (
                    <td
                      key={idx}
                      className="px-4 py-3"
                    >
                      {idx === 0 ? (
                        <button
                          onClick={() =>
                            onFilterSample(
                              record.Nome.replace(
                                /\s*[- ]*\d{2}\/\d{2}\/\d{4}.*$/,
                                ''
                              ).trim()
                            )
                          }
                          className="
                            cursor-pointer
                            rounded-md
                            px-2
                            py-1
                            text-left
                            font-medium
                            transition
                            hover:bg-neutral-200
                          "
                        >
                          {String(value)}
                        </button>
                      ) : (
                        String(value)
                      )}
                    </td>
                  )
                )}
                
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {error && (
                      <button
                        onClick={() =>
                          copyErrorMessage(record)
                        }
                        className="flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-red-600 hover:bg-red-100 "
                      >
                        <Copy size={16} />
                        Copiar
                      </button>
                    )}

                    <button
                      onClick={() =>
                        onDelete(record.Nome)
                      }
                      className="rounded-lg p-2 text-neutral-400 transition hover:bg-red-100 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              <td className="px-4 py-3">
                  <StatusSelect
                    value={record.status}
                    onChange={(status) =>
                      onStatusChange(
                        record.Nome,
                        status
                      )
                    }
                  />
                </td>
              </tr>  
            )
          })}
          
        </tbody>
      </table>
    </div>
  )
}   