'use client'

import { Copy } from 'lucide-react'
import {
  copyErrorMessage,
  hasError,
} from '@/lib/helpers'
import { NiraRecord } from '@/lib/types'

interface Props {
  record: NiraRecord
}

export function DataCard({
  record,
}: Props) {
  const error = hasError(record)

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm lg:hidden ${
        error
          ? 'border-red-300 bg-red-50'
          : 'border-neutral-200'
      }`}
    >
      <div className="mb-3">
        <h2 className="text-base font-bold">
          {record.Nome}
        </h2>

        <p className="text-sm text-neutral-500">
          {record['Data/Hora']}
        </p>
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