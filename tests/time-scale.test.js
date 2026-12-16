import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MAX_WEIGHT_G, activeStops, frameAt, measured, snapWeek, verified,
} from '../assets/time-scale.js';

const load = name => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url)));
const growth = load('growth');
const comparisons = load('compare');

// 以下の計算用の値は架空。アプリで読み込まれるデータとは分ける。
const mock = (id, week, lengthCm, weightG) => ({
  id, week, lengthCm, weightG, events: [id], source: '計算テスト用', checked: true,
});
const points = [
  mock('egg', 0, 0.01, null), mock('heart', 4, 0.1, 0),
  mock('limbs', 8, 1, 35), mock('move', 24, 10, 1750), mock('birth', 38, 50, 3500),
];
const objects = [0.1, 1, 10, 100, 500].map(lengthMm => ({
  lengthMm, measuredBy: '計算テスト用', checked: true,
}));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8,
  `${actual} ≠ ${expected}`);
const blank = frame => assert.deepEqual([frame.weekText, frame.lengthText, frame.weightText], ['', '', '']);

test('実データの構造・順序・出典、未照合の全区間を点検する', () => {
  const stops = activeStops(growth);
  for (const id of ['egg', 'heart', 'limbs', 'move', 'birth']) {
    assert.ok(stops.some(point => point.id === id));
  }
  for (const point of growth) {
    assert.equal(typeof point.checked, 'boolean');
    assert.equal(typeof point.source, 'string');
    if (point.checked) assert.ok(verified(point));
    assert.ok(point.lengthCm === null || (Number.isFinite(point.lengthCm) && point.lengthCm > 0));
    assert.ok(point.weightG === null || (Number.isFinite(point.weightG) && point.weightG >= 0));
    assert.ok(point.events.every(text => !/[0-9０-９]/u.test(text)));
  }
  assert.equal(new Set(comparisons.map(item => item.id)).size, comparisons.length);
  for (const item of comparisons) {
    assert.ok(item.name && !/[0-9０-９]/u.test(item.name));
    assert.equal(typeof item.checked, 'boolean');
    assert.equal(typeof item.measuredBy, 'string');
    if (item.checked) assert.ok(measured(item));
  }
  for (let week = 0; week <= 38; week += 0.25) {
    const frame = frameAt(stops, comparisons, week);
    if (!verified(frame.point)) blank(frame);
    if (frame.point && !verified(frame.point)) {
      assert.equal(frame.tickGap, null);
      assert.equal(frame.massRatio, null);
    }
  }
});

test('欠損・重複・週の逆転を検知し、教科書による追加の時期を扱う', () => {
  const bad = [null, [], points.slice(1), points.slice(0, -1),
    points.toReversed(), points.with(1, points[2]),
    points.with(1, { ...points[1], week: 9 }), points.with(1, { ...points[1], events: [] })];
  for (const rows of bad) assert.throws(() => activeStops(rows), TypeError);
  const hair = mock('hair', 32, null, null);
  const extra = points.toSpliced(4, 0, hair);
  assert.ok(activeStops(extra).includes(hair));
  for (const patch of [{ source: '' }, { checked: false }]) {
    assert.deepEqual(activeStops(extra.with(4, { ...hair, ...patch })), points);
  }
  const middle = mock('middle', 16, null, null);
  assert.equal(snapWeek(activeStops(points.toSpliced(3, 0, middle)), 8, 38), 16);
});

test('前進は最初の点で止まる。逆方向は自由。動き軽減時は段階移動', () => {
  assert.equal(snapWeek(points, 0, 3.75), 3.75);
  assert.equal(snapWeek(points, 3.75, 38), 4);
  assert.equal(snapWeek(points, 4, 38), 8);
  assert.equal(snapWeek(points, 8, 38), 24);
  assert.equal(snapWeek(points, 24, 99), 38);
  assert.equal(snapWeek(points, 38, 38), 38);
  assert.equal(snapWeek(points, 38, 6.25), 6.25);
  assert.equal(snapWeek(points, 6, -1), 0);
  assert.equal(snapWeek(points, 8, NaN), 8);
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1].week, to = points[i].week;
    assert.equal(snapWeek(points, from, from + 1, true), to);
    assert.equal(snapWeek(points, to, to - 1, true), from);
  }
  assert.equal(snapWeek(points, 38, 0, true), 0);
});

test('段階・点・進み具合を区別し、拡大像から窓に移ったあとは絵が連続的に育つ', () => {
  assert.equal(frameAt(points, [], 0).figureHeight, 180);
  let last = 60;
  for (let week = 0.25; week <= 38; week += 0.25) {
    const frame = frameAt(points, [], week);
    assert.ok(frame.figureHeight >= last && frame.figureHeight - last <= 2.5);
    assert.ok(frame.progress >= 0 && frame.progress <= 1);
    last = frame.figureHeight;
  }
  assert.equal(last, 210);
  const middle = frameAt(points, [], 16);
  assert.equal(middle.stage.id, 'limbs');
  assert.equal(middle.point, null);
  assert.equal(middle.progress, 0.5);
  assert.equal(frameAt(points, [], 24).point.id, 'move');
});

test('照合済みの点だけに合わせた単位で値を出し、補間値には文字をつけない', () => {
  const egg = frameAt(points, objects, 0);
  assert.deepEqual([egg.weekText, egg.lengthText, egg.weightText], ['0週', '約0.1mm', '']);
  const move = frameAt(points, objects, 24);
  assert.deepEqual([move.weekText, move.lengthText, move.weightText], ['約24週', '約10cm', '約1750g']);
  const middle = frameAt(points, objects, 16);
  blank(middle);
  close(middle.lengthMM, Math.sqrt(10 * 100));
  assert.equal(frameAt(points, objects, 0.125).massRatio, null);
  assert.equal(frameAt(points, objects, 4).weightText, '約0g');
});

test('未照合、文字列の true、出典空欄・未照合のデータは点にも前後の区間にも数値を渡さない', () => {
  for (const patch of [{ checked: false }, { checked: 'true' }, { checked: 1 },
    { source: '' }, { source: '　' }, { source: '未照合' }, { source: null }]) {
    const rows = points.with(2, { ...points[2], ...patch });
    for (const week of [4.5, 8, 20]) {
      const frame = frameAt(rows, objects, week);
      blank(frame);
      for (const field of ['lengthMM', 'massRatio', 'unitMM', 'tickGap', 'comparison', 'comparisonHeight']) {
        assert.equal(frame[field], null);
      }
    }
  }
  const rows = points.with(2, { ...points[2], lengthCm: '1', weightG: -1 });
  const frame = frameAt(rows, objects, 8);
  assert.equal(frame.weekText, '約8週');
  assert.equal(frame.lengthText, '');
  assert.equal(frame.weightText, '');
});

test('全区間で長さに対する倍率を絵、比較物、10倍刻みのものさしで共有する', () => {
  let lastUnit = null;
  for (let week = 0; week <= 38; week += 0.25) {
    const frame = frameAt(points, objects, week);
    assert.ok(frame.comparison);
    const scale = frame.figureHeight / frame.lengthMM;
    close(frame.tickGap / frame.unitMM, scale);
    close(frame.comparisonHeight / frame.comparison.lengthMm, scale);
    close(Math.log10(frame.unitMM), Math.round(Math.log10(frame.unitMM)));
    if (lastUnit && lastUnit !== frame.unitMM) close(frame.unitMM / lastUnit, 10);
    lastUnit = frame.unitMM;
    if (!frame.point) blank(frame);
  }
});

test('比較物には実測記録と照合フラグが必要。重さだけのものは長さに使わない', () => {
  const invalid = [{ checked: false }, { measuredBy: ' ' }, { checked: 'true' }, { lengthMm: 0 }]
    .map(patch => ({ ...objects[2], ...patch }));
  assert.ok(invalid.every(item => !measured(item)));
  const weightOnly = { checked: true, measuredBy: '計算テスト用', weightG: 10 };
  assert.ok(measured(weightOnly));
  const frame = frameAt(points, [...invalid, weightOnly], 8);
  assert.equal(frame.comparison, null);
  assert.equal(frame.comparisonHeight, null);
  assert.ok(frame.tickGap > 0);
});

test('はかりは線形。ゼロ表示と記録がない場合を区別する', () => {
  assert.equal(MAX_WEIGHT_G, 3500);
  assert.equal(frameAt(points, [], 0).massRatio, null);
  assert.equal(frameAt(points, [], 4).massRatio, 0);
  assert.equal(frameAt(points, [], 8).massRatio, 0.01);
  assert.equal(frameAt(points, [], 24).massRatio, 0.5);
  assert.equal(frameAt(points, [], 38).massRatio, 1);
  for (let week = 24; week <= 38; week++) {
    close(frameAt(points, [], week).massRatio, 0.5 + (week - 24) / 28);
  }
});
