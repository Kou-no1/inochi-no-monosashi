// 週はすべて受精後の週。子ども向けの値・読み上げには *Text だけを使う。
export const MAX_WEIGHT_G = 3500;
const hasSource = value => typeof value === 'string' && value.trim() !== '' && value.trim() !== '未照合';
const positive = value => Number.isFinite(value) && value > 0;

export function verified(point) {
  return point?.checked === true && hasSource(point.source);
}

export function measured(item) {
  return item?.checked === true && hasSource(item.measuredBy)
    && (positive(item.lengthMm) || positive(item.weightG));
}

export function activeStops(growth) {
  if (!Array.isArray(growth) || growth[0]?.id !== 'egg' || growth[0].week !== 0
      || growth.at(-1)?.id !== 'birth' || growth.at(-1).week !== 38) {
    throw new TypeError('育ちのデータのはじまりと終わりを確認してください。');
  }
  const ids = new Set();
  for (const [i, row] of growth.entries()) {
    if (typeof row?.id !== 'string' || !row.id.trim() || ids.has(row.id)
        || !Number.isFinite(row.week) || (i > 0 && row.week <= growth[i - 1].week)
        || !Array.isArray(row.events) || !row.events.length
        || !row.events.every(event => typeof event === 'string' && event.trim())) {
      throw new TypeError('育ちのデータの名前、週の順、できごとを確認してください。');
    }
    ids.add(row.id);
  }
  return growth.filter(row => row.id !== 'hair' || verified(row));
}

function bounded(stops, value) {
  const first = stops[0].week;
  return Number.isFinite(value) ? Math.min(stops.at(-1).week, Math.max(first, value)) : first;
}

// ドラッグ中は通過した節目に引き戻さない。離した位置の近くにある節目だけを選ぶ。
export function snapWeek(stops, target, radius = 0) {
  const goal = bounded(stops, target);
  const nearest = stops.reduce((a,b) =>
    Math.abs(a.week-goal) <= Math.abs(b.week-goal) ? a : b);
  return Math.abs(nearest.week-goal) <= radius ? nearest.week : Math.round(goal*4)/4;
}

// ここでの高さは SVG の構図だけを決める。欠測値を cm や g に置き換えない。
// はじめは虫めがねの拡大像。以後は窓の中で途切れずに絵を大きくする。
const framing = [[1, 60], [4, 90], [8, 120], [24, 160], [38, 210]];
function artworkHeight(week) {
  if (week === 0) return 180;
  if (week <= 1) return 60;
  const i = framing.findIndex(([w]) => w >= week);
  const [start, a] = framing[i - 1];
  const [end, b] = framing[i];
  return a + (b - a) * (week - start) / (end - start);
}

function lengthOf(point) {
  return verified(point) && positive(point.lengthCm) ? point.lengthCm * 10 : null;
}

function weightOf(point) {
  return verified(point) && Number.isFinite(point.weightG) && point.weightG >= 0
    ? point.weightG : null;
}

// 片端でも欠けた区間は、目盛り・比較物・針を出さない。
function interpolate(start, end, progress, geometric = false) {
  if (start === null || end === null) return null;
  return geometric ? start * (end / start) ** progress : start + (end - start) * progress;
}

function ruler(lengthMM, figureHeight, comparisons) {
  if (!positive(lengthMM)) {
    return { unitMM: null, tickGap: null, comparison: null, comparisonHeight: null };
  }
  // 絵、主目盛り、比較物に共通の変換。主目盛りは 10 の整数乗の mm に限る。
  const scale = figureHeight / lengthMM;
  const unitMM = 10 ** Math.round(Math.log10(44 / scale));
  let comparison = null;
  let nearest = Infinity;
  for (const item of comparisons) {
    if (!measured(item) || !positive(item.lengthMm)) continue;
    const height = item.lengthMm * scale;
    if (height < 1 || height > 210) continue;
    const distance = Math.abs(height - figureHeight);
    if (distance < nearest) {
      comparison = item;
      nearest = distance;
    }
  }
  return { unitMM, tickGap: unitMM * scale, comparison,
    comparisonHeight: comparison ? comparison.lengthMm * scale : null };
}

const format = new Intl.NumberFormat('ja-JP', { useGrouping: false, maximumSignificantDigits: 15 });

export function frameAt(stops, comparisons, week) {
  week = bounded(stops, week);
  const i = stops.findLastIndex(row => row.week <= week);
  const stage = stops[i];
  const next = stops[i + 1];
  const point = week === stage.week ? stage : null;
  const progress = next ? (week - stage.week) / (next.week - stage.week) : 1;
  const lengthMM = point ? lengthOf(point)
    : interpolate(lengthOf(stage), lengthOf(next), progress, true);
  const weightG = point ? weightOf(point)
    : interpolate(weightOf(stage), weightOf(next), progress);
  const figureHeight = artworkHeight(week);
  const labelled = verified(point);
  return {
    point, stage, progress,
    weekText: labelled ? (week === 0 ? '0週' : `約${format.format(week)}週`) : '',
    lengthText: labelled && lengthMM !== null
      ? (lengthMM < 1 ? `約${format.format(lengthMM)}mm` : `約${format.format(point.lengthCm)}cm`) : '',
    weightText: labelled && weightG !== null ? `約${format.format(weightG)}g` : '',
    massRatio: weightG !== null && weightG <= MAX_WEIGHT_G ? weightG / MAX_WEIGHT_G : null,
    lengthMM, figureHeight, ...ruler(lengthMM, figureHeight, comparisons),
  };
}
