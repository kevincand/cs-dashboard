import { apiExample } from "@/lib/ApiExample";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SpectralReading {
  [key: string]: number[];
}

interface NirDevice {
  id: number;
  numSerie: string;
  contagemLeituras: number;
  tipoNir: string;
}

interface SpectralApiResponse {
  wavelengths: number[];
  nir: NirDevice;
  absorbancias: SpectralReading;
  tipoReplicata: string;
}

interface AnalysisFlag {
  rule: string;
  description: string;
  severity: "warning" | "critical";
  value?: number;
}

interface SpectralAnalysisResult {
  consistent: boolean;          // true = leitura OK, false = inconsistência detectada
  flags: AnalysisFlag[];        // lista detalhada de problemas encontrados
  stats: {
    minAbsorbance: number;
    maxAbsorbance: number;
    meanDivergence: number;     // desvio médio entre leituras (ponto a ponto)
    maxDivergence: number;      // maior divergência pontual entre leituras
    endSpread: number;          // spread entre leituras nos últimos pontos
  };
}

// ─── Thresholds (farelo de soja – NIR 900–1700 nm) ───────────────────────────

const THRESHOLDS = {
  // Faixa absoluta aceitável de absorbância
  absMin: 0.10,
  absMax: 0.80,

  // Faixa esperada para farelo de soja
  soybeanMaxExpected: 0.62,
  soybeanMinExpected: 0.10,

  // Divergência média entre leituras (desvio padrão médio ponto a ponto)
  meanStdDevWarning: 0.012,
  meanStdDevCritical: 0.025,

  // Divergência máxima (range max-min em qualquer ponto entre as 5 leituras)
  maxPointRangeWarning: 0.04,
  maxPointRangeCritical: 0.08,

  // Spread nos últimos N pontos (final do espectro)
  endWindowSize: 15,
  endSpreadWarning: 0.04,
  endSpreadCritical: 0.08,

  // Spread nos primeiros N pontos (início do espectro – baseline)
  baselineWindowSize: 10,
  baselineSpreadWarning: 0.03,

  // Outlier: leitura cujo valor médio se afasta muito da mediana das leituras
  outlierZScoreThreshold: 2.5,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function mean(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function stdDev(arr: number[]): number {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length);
}

function median(arr: number[]): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

// ─── Mock da API ──────────────────────────────────────────────────────────────

async function fetchSpectralData(url: string): Promise<SpectralApiResponse> {
  // Em produção: return await fetch(url).then(r => r.json());
  console.log(`[mock] Fetching spectral data from: ${url}`);

  return apiExample; // resposta mockada para desenvolvimento e testes
}

// ─── Análise Principal ────────────────────────────────────────────────────────

export async function analyzeSpectrum(url: string): Promise<SpectralAnalysisResult> {
  const data = await fetchSpectralData(url);

  const readings = Object.values(data.absorbancias); // number[][]
  const numPoints = data.wavelengths.length;
  const flags: AnalysisFlag[] = [];

  // Garante que todas as leituras têm o mesmo comprimento
  const validReadings = readings.filter(r => r.length === numPoints);
  if (validReadings.length !== readings.length) {
    flags.push({
      rule: "LENGTH_MISMATCH",
      description: `${readings.length - validReadings.length} leitura(s) com número de pontos diferente do esperado (${numPoints}).`,
      severity: "critical",
    });
  }

  // ── 1. Faixa absoluta de absorbância ────────────────────────────────────────
  const allValues = validReadings.flat();
  const globalMin = Math.min(...allValues);
  const globalMax = Math.max(...allValues);

  if (globalMin < THRESHOLDS.absMin) {
    flags.push({
      rule: "ABS_TOO_LOW",
      description: `Absorbância mínima ${globalMin.toFixed(4)} está abaixo do limite aceitável (${THRESHOLDS.absMin}).`,
      severity: "critical",
      value: globalMin,
    });
  }

  if (globalMax > THRESHOLDS.absMax) {
    flags.push({
      rule: "ABS_TOO_HIGH",
      description: `Absorbância máxima ${globalMax.toFixed(4)} ultrapassa o limite aceitável (${THRESHOLDS.absMax}).`,
      severity: "critical",
      value: globalMax,
    });
  }

  // ── 2. Faixa esperada para farelo de soja ───────────────────────────────────
  if (globalMax > THRESHOLDS.soybeanMaxExpected) {
    flags.push({
      rule: "SOYBEAN_MAX_EXCEEDED",
      description: `Absorbância máxima ${globalMax.toFixed(4)} acima do esperado para farelo de soja (≤ ${THRESHOLDS.soybeanMaxExpected}).`,
      severity: "warning",
      value: globalMax,
    });
  }

  // ── 3. Divergência ponto a ponto entre leituras ─────────────────────────────
  const pointwiseRanges: number[] = [];
  const pointwiseStdDevs: number[] = [];

  for (let i = 0; i < numPoints; i++) {
    const pointValues = validReadings.map(r => r[i]);
    const ptMin = Math.min(...pointValues);
    const ptMax = Math.max(...pointValues);
    pointwiseRanges.push(ptMax - ptMin);
    pointwiseStdDevs.push(stdDev(pointValues));
  }

  const meanDivergence = mean(pointwiseStdDevs);
  const maxDivergence = Math.max(...pointwiseRanges);

  if (meanDivergence >= THRESHOLDS.meanStdDevCritical) {
    flags.push({
      rule: "HIGH_MEAN_DIVERGENCE",
      description: `Desvio padrão médio entre leituras ${meanDivergence.toFixed(5)} excede limite crítico (${THRESHOLDS.meanStdDevCritical}).`,
      severity: "critical",
      value: meanDivergence,
    });
  } else if (meanDivergence >= THRESHOLDS.meanStdDevWarning) {
    flags.push({
      rule: "MODERATE_MEAN_DIVERGENCE",
      description: `Desvio padrão médio entre leituras ${meanDivergence.toFixed(5)} excede limite de alerta (${THRESHOLDS.meanStdDevWarning}).`,
      severity: "warning",
      value: meanDivergence,
    });
  }

  if (maxDivergence >= THRESHOLDS.maxPointRangeCritical) {
    flags.push({
      rule: "HIGH_POINT_RANGE",
      description: `Range máximo pontual ${maxDivergence.toFixed(4)} entre leituras excede limite crítico (${THRESHOLDS.maxPointRangeCritical}).`,
      severity: "critical",
      value: maxDivergence,
    });
  } else if (maxDivergence >= THRESHOLDS.maxPointRangeWarning) {
    flags.push({
      rule: "MODERATE_POINT_RANGE",
      description: `Range máximo pontual ${maxDivergence.toFixed(4)} entre leituras excede limite de alerta (${THRESHOLDS.maxPointRangeWarning}).`,
      severity: "warning",
      value: maxDivergence,
    });
  }

  // ── 4. Spread no final do espectro ──────────────────────────────────────────
  const endWindow = THRESHOLDS.endWindowSize;
  const endValues = validReadings.map(r => mean(r.slice(-endWindow)));
  const endSpread = Math.max(...endValues) - Math.min(...endValues);

  if (endSpread >= THRESHOLDS.endSpreadCritical) {
    flags.push({
      rule: "END_SPREAD_CRITICAL",
      description: `Spread no final do espectro (últimos ${endWindow} pontos) = ${endSpread.toFixed(4)} — divergência crítica entre leituras.`,
      severity: "critical",
      value: endSpread,
    });
  } else if (endSpread >= THRESHOLDS.endSpreadWarning) {
    flags.push({
      rule: "END_SPREAD_WARNING",
      description: `Spread no final do espectro (últimos ${endWindow} pontos) = ${endSpread.toFixed(4)} — divergência elevada.`,
      severity: "warning",
      value: endSpread,
    });
  }

  // ── 5. Consistência na baseline (início do espectro) ───────────────────────
  const baseWindow = THRESHOLDS.baselineWindowSize;
  const baseValues = validReadings.map(r => mean(r.slice(0, baseWindow)));
  const baseSpread = Math.max(...baseValues) - Math.min(...baseValues);

  if (baseSpread >= THRESHOLDS.baselineSpreadWarning) {
    flags.push({
      rule: "BASELINE_INCONSISTENT",
      description: `Spread na baseline (primeiros ${baseWindow} pontos) = ${baseSpread.toFixed(4)} — leituras partem de níveis diferentes.`,
      severity: "warning",
      value: baseSpread,
    });
  }

  // ── 6. Detecção de leitura outlier ──────────────────────────────────────────
  const readingMeans = validReadings.map(r => mean(r));
  const globalMeanOfMeans = mean(readingMeans);
  const sdOfMeans = stdDev(readingMeans);

  readingMeans.forEach((m, idx) => {
    const z = sdOfMeans > 0 ? Math.abs(m - globalMeanOfMeans) / sdOfMeans : 0;
    if (z >= THRESHOLDS.outlierZScoreThreshold) {
      flags.push({
        rule: "OUTLIER_READING",
        description: `Leitura ${idx + 1} é um possível outlier (z-score = ${z.toFixed(2)}, média = ${m.toFixed(4)}).`,
        severity: "warning",
        value: z,
      });
    }
  });

  // ── 7. Tendência crescente/decrescente anômala no final ─────────────────────
  // Se o valor médio final das leituras supera em mais de 50% o valor médio do meio
  const midStart = Math.floor(numPoints * 0.4);
  const midEnd = Math.floor(numPoints * 0.6);
  const midMean = mean(validReadings.flatMap(r => r.slice(midStart, midEnd)));
  const endMean = mean(endValues);

  if (endMean > midMean * 1.6) {
    flags.push({
      rule: "ABNORMAL_END_RISE",
      description: `Absorbância no final do espectro (${endMean.toFixed(4)}) é >60% maior que no meio (${midMean.toFixed(4)}). Possível saturação ou contaminação.`,
      severity: "warning",
      value: endMean / midMean,
    });
  }

  // ── Resultado ────────────────────────────────────────────────────────────────
  const hasCritical = flags.some(f => f.severity === "critical");
  const hasWarning = flags.some(f => f.severity === "warning");

  // consistent = true apenas se não houver nenhum flag crítico NEM de aviso
  const consistent = !hasCritical && !hasWarning;

  return {
    consistent,
    flags,
    stats: {
      minAbsorbance: globalMin,
      maxAbsorbance: globalMax,
      meanDivergence,
      maxDivergence,
      endSpread,
    },
  };
}

// ─── Execução de exemplo ──────────────────────────────────────────────────────

(async () => {
  const result = await analyzeSpectrum("https://api.example.com/spectrum/542727");

  console.log("\n══════════════ Resultado da Análise ══════════════");
  console.log(`Consistente: ${result.consistent}`);
  console.log("\nEstatísticas:");
  console.table(result.stats);

  if (result.flags.length === 0) {
    console.log("\n✅ Nenhuma inconsistência detectada.");
  } else {
    console.log(`\n⚠️  ${result.flags.length} flag(s) detectado(s):\n`);
    result.flags.forEach((f, i) => {
      const icon = f.severity === "critical" ? "🔴" : "🟡";
      console.log(`${icon} [${f.severity.toUpperCase()}] ${f.rule}`);
      console.log(`   ${f.description}`);
    });
  }
})();