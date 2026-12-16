export const STORAGE_KEY = 'manabitane.inochi-monosashi.v1';
export function openState(getStorage) {
  const result = { resume:null, message:'中断した場面をこの端末に保存できます。' };
  let storage, original;
  try {
    storage = getStorage();
    original = storage.getItem(STORAGE_KEY);
    if (original !== null) {
      const d = JSON.parse(original);
      if (d?.v !== 1 || !Number.isFinite(d.week) || d.week<0 || d.week>38 ||
        !Array.isArray(d.cards) || !Array.isArray(d.pins) || typeof d.seenIntro !== 'boolean') {
        throw new TypeError();
      }
      if (d.seenIntro) result.resume = d.week;
    }
  } catch {
    result.message = '以前の記録を保護するため、この画面では保存せずに使えます。';
    storage = null;
  }
  result.save = (week,seenIntro=true) => {
    if (!storage) return;
    try {
      if (storage.getItem(STORAGE_KEY) !== original) throw new Error();
      const old = original === null ? {} : JSON.parse(original);
      const next = JSON.stringify({v:1, week, cards:old.cards??[], pins:old.pins??[], seenIntro});
      storage.setItem(STORAGE_KEY,next);
      original=next;
    } catch {
      storage=null;
      result.message = '保存できませんでした。ほかの画面の記録は書きかえません。';
    }
  };
  return result;
}
