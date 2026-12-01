function normalizeClickCount(i) {
  return !Number.isFinite(i) || i <= 0 ? 0 : Math.trunc(i);
}
__name(normalizeClickCount, "normalizeClickCount");
function isDoubleClickOfPreviousClick(i, e) {
  if (
    i == null ||
    i.type !== FlashMouseEvent.CLICK ||
    e.type !== FlashMouseEvent.DOUBLE_CLICK ||
    i.stageX !== e.stageX ||
    i.stageY !== e.stageY
  )
    return false;
  let t = normalizeClickCount(i.clickCount);
  let r = normalizeClickCount(e.clickCount);
  return r < 2 ? false : t === 0 || t === r || t + 1 === r;
}
__name(isDoubleClickOfPreviousClick, "isDoubleClickOfPreviousClick");
