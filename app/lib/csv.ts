import Papa from 'papaparse'
import { NiraRecord } from './types'

function normalizeHeader(header: string) {
    
  return header
    .replace(/\uFFFD/g, '') //refatorar isso depois
    .trim()
    .toLowerCase()
}

function parseNumber(value: any): number {
  if (!value) return 0

  return Number(
    String(value)
      .replace(',', '.')
      .replace('%', '')
      .trim()
  )
}

export function parseCsv(
  file: File
): Promise<NiraRecord[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: 'UTF-8',

      complete: (result) => {
        try {
          const rows = result.data as any[]
            
          const parsed: NiraRecord[] = rows.map(
            (row) => {
              const normalized: Record<
                string,
                any
              > = {}
                
              Object.keys(row).forEach((key) => {
                normalized[
                  normalizeHeader(key)
                ] = row[key]
              })
              console.log(normalized, normalized['operador']);
              return {
                Nome:
                  normalized['nome'] || '',
                
                Operador: 
                  normalized['operador']
                    ?.replace(/\uFFFD/g, '') || '', //isso também precisa ser refatorado

                'Data/Hora':
                  normalized['data/hora'] ||
                  '',

                Dispositivo:
                  normalized['dispositivo'] ||
                  '',

                'Tipo do Nir':
                  normalized['tipo do nir'] ||
                  '',

                'Proteína':
                  parseNumber(
                    normalized[
                      'protena in natura, %'
                    ]
                  ),

                'Óleo':
                  parseNumber(
                    normalized[
                      'leo in natura, %'
                    ]
                  ),

                'Umidade': parseNumber(
                  normalized['umidade, %']
                ),

                'Cinzas':
                  parseNumber(
                    normalized[
                      'cinzas in natura, %'
                    ]
                  ),

                'Fibra':
                  parseNumber(
                    normalized[
                      'fibra in natura, %'
                    ]
                  ),

                'Densidade':
                  parseNumber(
                    normalized[
                      'densidade in natura, %'
                    ]
                  ),
              }
            }
          )

          resolve(parsed)
        } catch (error) {
          reject(error)
        }
      },

      error: (error) => reject(error),
    })
  })
}