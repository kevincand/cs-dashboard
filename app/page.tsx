'use client'

import { useEffect, useMemo, useState } from 'react'

import { Trash2 } from 'lucide-react'

import { DataCard } from '@/components/DataCard'
import { DataTable } from '@/components/DataTable'
import { EmptyState } from '@/components/EmptyState'
import { FileUpload } from '@/components/FileUpload'

import { parseCsv } from '@/lib/csv'
import {
  AnalysisStatus,
  NiraRecord,
  SortDirection,
  SortKey,
} from '@/lib/types'
import { getSampleGroup } from '@/lib/helpers'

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

  const [sampleFilter, setSampleFilter] =
    useState<string | null>(null)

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

    setData((current) => {
      const updated = current.filter(
        (item) => item.Nome !== name
      )

      if (sampleFilter) {
        const stillExists = updated.some(
          (item) =>
            getSampleGroup(item.Nome) ===
            sampleFilter
        )

        if (!stillExists) {
          setSampleFilter(null)
        }
      }

      return updated
    })
  }


  function clearStorage() {
    const confirmed = confirm(
      'Deseja limpar os dados salvos?'
    )

    if (!confirmed) return

    localStorage.removeItem(STORAGE_KEY)
    setData([])
  }

  const filteredData = useMemo(() => {
    if (!sampleFilter) return data

    return data.filter(
      (item) =>
        getSampleGroup(item.Nome) ===
        sampleFilter
    )
  }, [data, sampleFilter])

  function updateStatus(
    name: string,
    status: AnalysisStatus
  ) {
    setData((current) =>
      current.map((item) =>
        item.Nome === name
          ? {
            ...item,
            status,
          }
          : item
      )
    )
  }

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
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
  }, [
    filteredData,
    sortDirection,
    sortKey,
  ])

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
        {sampleFilter && (
          <div className="flex items-center gap-3 rounded-xl border bg-white px-4 py-3">
            <span className="text-sm">
              Filtro ativo:
              <strong className="ml-1">
                {sampleFilter}
              </strong>
            </span>

            <button
              onClick={() =>
                setSampleFilter(null)
              }
              className="rounded-lg border px-3 py-1 text-sm hover:bg-neutral-100"
            >
              Limpar filtro
            </button>
          </div>
        )}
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
              onFilterSample={setSampleFilter}
              onStatusChange={updateStatus}
            />

            <div className="grid gap-4 lg:hidden">
              {sortedData.map((record, index) => (
                <DataCard
                  key={index}
                  record={record}
                  onDelete={handleDelete}
                  onFilterSample={setSampleFilter}
                   onStatusChange={updateStatus}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )

}

