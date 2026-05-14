'use client'

import { useRef } from 'react'

import { Upload } from 'lucide-react'

interface Props {
  onFileSelect: (file: File) => void
}

export function FileUpload({
  onFileSelect,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement>(null)

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0]

    if (!file) return

    onFileSelect(file)

    // Permite reimportar o mesmo arquivo
    e.target.value = ''

    // Fallback extra
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-black px-4 py-3 text-white hover:bg-neutral-800">
      <Upload size={18} />

      <span>Upload CSV</span>

      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleChange}
      />
    </label>
  )
}