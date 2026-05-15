'use client'

import { useEffect, useMemo, useState } from 'react'

import { Trash2 } from 'lucide-react'

import { DataCard } from '@/components/DataCard'
import { DataTable } from '@/components/DataTable'
import { EmptyState } from '@/components/EmptyState'
import { FileUpload } from '@/components/FileUpload'

import { parseCsv } from '@/lib/csv'
import {
  NiraRecord,
  SortDirection,
  SortKey,
} from '@/lib/types'

const STORAGE_KEY = 'nira-dashboard-data'

export default function HomePage() {
  const [data, setData] = useState<NiraRecord[]>(
    []
  )

  const [sortKey, setSortKey] =
    useState<SortKey>('Nome')

  const [sortDirection, setSortDirection] =
    useState<SortDirection>('asc')

  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const saved =
      localStorage.getItem(STORAGE_KEY)

    if (saved) {
      try {
        setData(JSON.parse(saved))
      } catch (error) {
        console.error(
          'Erro ao carregar localStorage'
        )
      }
    }

    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    )
  }, [data, loaded])

  async function handleFile(file: File) {
    try {
      const parsed = await parseCsv(file)
      setData((currentData) => {
        const existingNames = new Set(
          currentData.map((item) => item.Nome)
        )

        const newRecords = parsed.filter(
          (item) => !existingNames.has(item.Nome)
        )

        return [...currentData, ...newRecords]
      })
    } catch (error) {
      console.error(error)
      alert('Erro ao processar CSV')
    }
  }

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDirection((prev) =>
        prev === 'asc' ? 'desc' : 'asc'
      )

      return
    }

    setSortKey(key)
    setSortDirection('asc')
  }

  function handleDelete(name: string) {
    const confirmed = confirm(
      `Excluir registro ${name}?`
    )

    if (!confirmed) return

    setData((current) =>
      current.filter(
        (item) => item.Nome !== name
      )
    )
  }

  function clearStorage() {
    const confirmed = confirm(
      'Deseja limpar os dados salvos?'
    )

    if (!confirmed) return

    localStorage.removeItem(STORAGE_KEY)
    setData([])
  }

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const aValue = a[sortKey]
      const bValue = b[sortKey]

      if (
        typeof aValue === 'number' &&
        typeof bValue === 'number'
      ) {
        return sortDirection === 'asc'
          ? aValue - bValue
          : bValue - aValue
      }

      return sortDirection === 'asc'
        ? String(aValue).localeCompare(
          String(bValue)
        )
        : String(bValue).localeCompare(
          String(aValue)
        )
    })
  }, [data, sortDirection, sortKey])

  return (
    <main className="min-h-screen bg-neutral-50 p-4 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Dashboard NIRA
            </h1>

            <p className="text-neutral-500">
              Controle de análises de farelo de soja
            </p>
          </div>

          <div className="flex gap-3">
            <FileUpload
              onFileSelect={handleFile}
            />

            {data.length > 0 && (
              <button
                onClick={clearStorage}
                className="flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-3 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={18} />

                Limpar Dados
              </button>
            )}
          </div>
        </div>

        {sortedData.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <DataTable
              data={sortedData}
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
              onDelete={handleDelete}
            />

            <div className="grid gap-4 lg:hidden">
              {sortedData.map((record, index) => (
                <DataCard
                  key={index}
                  record={record}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}