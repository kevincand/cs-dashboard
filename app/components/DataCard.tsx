'use client'

import { Copy, Trash2 } from 'lucide-react'
import {
  copyErrorMessage,
  getStatusColor,
  hasError,
} from '@/lib/helpers'
import { NiraRecord } from '@/lib/types'

interface Props {
  record: NiraRecord
  onDelete: (name: string) => void
  onFilterSample: (sample: string) => void
  onStatusChange: (
    name: string,
    status: any
  ) => void
}
import { StatusSelect } from './StatusSelect'

export function DataCard({
  record,
  onDelete,
  onFilterSample,
  onStatusChange,
}: Props) {
  const error = hasError(record)

  return (
    <div
      className={`relative rounded-2xl border p-4 shadow-sm lg:hidden ${ 
                          getStatusColor(record.status, error)
        }`}
    >
      <button
        onClick={() =>
          onDelete(record.Nome)
        }
        className="absolute right-3 top-3 rounded-lg p-2 text-neutral-400 transition hover:bg-red-100 hover:text-red-600"
      >
        <Trash2 size={16} />
      </button>
      <div className="mb-3">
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
            px-1
            py-1
            text-left
            text-base
            font-bold
            transition
            hover:bg-neutral-100
          "
        >
          {record.Nome}
        </button>

        <p className="text-sm text-neutral-500">
          {record['Data/Hora']}
        </p>
      </div>
      <div className="mb-4">
        <StatusSelect
          value={record.status}
          onChange={(status) =>
            onStatusChange(
              record.Nome,
              status
            )
          }
        />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-neutral-100 p-3">
          <p className="text-xs text-neutral-500">
            Proteína
          </p>

          <p className="text-lg font-bold">
            {record['Proteína']}%
          </p>
        </div>

        <div className="rounded-xl bg-neutral-100 p-3">
          <p className="text-xs text-neutral-500">
            Umidade
          </p>

          <p className="text-lg font-bold">
            {record['Umidade']}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <span className="font-medium">
            Operador:
          </span>{' '}
          {record.Operador}
        </div>

        <div>
          <span className="font-medium">
            Dispositivo:
          </span>{' '}
          {record.Dispositivo}
        </div>

        <div>
          <span className="font-medium">
            Óleo:
          </span>{' '}
          {record['Óleo']}%
        </div>

        <div>
          <span className="font-medium">
            Fibra:
          </span>{' '}
          {record['Fibra']}%
        </div>

        <div>
          <span className="font-medium">
            Cinzas:
          </span>{' '}
          {record['Cinzas']}%
        </div>

        <div>
          <span className="font-medium">
            Densidade:
          </span>{' '}
          {record['Densidade']}%
        </div>
      </div>

      {error && (
        <button
          onClick={() =>
            copyErrorMessage(record)
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-300 px-4 py-3 text-red-600"
        >
          <Copy size={16} />
          Copiar mensagem
        </button>
      )}
    </div>
  )
}