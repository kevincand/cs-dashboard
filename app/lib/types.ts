export interface NiraRecord {
  Nome: string
  Operador: string
  'Data/Hora': string
  Dispositivo: string
  'Tipo do Nir': string
  'Proteína': number
  'Óleo': number
  'Umidade': number
  'Cinzas': number
  'Fibra': number
  'Densidade': number
  status?: AnalysisStatus
}

export type SortKey = keyof NiraRecord

export type SortDirection = 'asc' | 'desc'

export type AnalysisStatus =
  | 'Pendente'
  | 'Analisado'
  | 'Conferido'