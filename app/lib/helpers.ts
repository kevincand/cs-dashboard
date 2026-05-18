import { NiraRecord } from './types'

export function parseNumber(value: string | number): number {
  if (typeof value === 'number') return value

  return Number(
    String(value)
      .replace(',', '.')
      .trim()
  )
}

export function hasError(record: NiraRecord): boolean {
  const protein = record['Proteína']
  const humidity = record['Umidade']

  return protein < 45 || protein > 47 || humidity > 12.5
}

export function getErrorReason(record: NiraRecord): string[] {
  const reasons: string[] = []

  const protein = record['Proteína']
  const humidity = record['Umidade']
  const oil = record['Óleo']

  if (protein > 47) {
    reasons.push('Proteína alta')
  }
  if (protein < 45) {
    reasons.push('Proteína baixa')
  }

  if (humidity > 12.5) {
    reasons.push('Umidade elevada')
  }

  if (oil > 2.25 && protein > 48) { // TIPO 1 - Óleo elevado para % de proteína
    reasons.push('Óleo muito elevado')
  }

  return reasons
}

export function copyErrorMessage(record: NiraRecord) {
  const operador = record['Operador']
  const id = record.Nome.replace(/\s*[- ]*\d{2}\/\d{2}\/\d{4}.*$/, "").trim();
  const reasons = getErrorReason(record).join(' e ')
  const operacao = operador.replace('Operao', 'Operação')

  const text = `Favor refazer a análise da amostra ${id} devido a ${reasons} - ${operacao}.`

  navigator.clipboard.writeText(text)
}

export function getSampleGroup(
  name: string
): string {
  return name
    .replace(
      /\s*[- ]*\d{2}\/\d{2}\/\d{4}.*$/,
      ''
    )
    .trim()
}

export function getStatusColor(
  status?: string, error?: Boolean
) {
  switch (status) {
    case 'Analisado':
      return 'bg-blue-100 border-blue-200'

    case 'Conferido':
      return 'bg-green-100  border-green-200'

    /* default:
      return 'bg-neutral-100 text-neutral-700 border-neutral-200' */
  }
  if (error){
     return 'border-b border-red-200 bg-red-50'
  }
  return 'border-b' 
}