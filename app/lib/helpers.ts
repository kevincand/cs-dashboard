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

  if (protein < 45 || protein > 47) {
    reasons.push('Proteína fora do padrão')
  }

  if (humidity > 12.5) {
    reasons.push('Umidade elevada')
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