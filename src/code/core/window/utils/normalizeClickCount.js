function normalizeClickCount(clickCount) {
  return !Number.isFinite(clickCount) || clickCount <= 0 ? 0 : Math.trunc(clickCount);
}
__name(normalizeClickCount, "normalizeClickCount");
function isDoubleClickOfPreviousClick(previousEvent, event) {
  if (
    previousEvent == null ||
    previousEvent.type !== FlashMouseEvent.CLICK ||
    event.type !== FlashMouseEvent.DOUBLE_CLICK ||
    previousEvent.stageX !== event.stageX ||
    previousEvent.stageY !== event.stageY
  )
    return false;
  let previousClickCount = normalizeClickCount(previousEvent.clickCount);
  let clickCount = normalizeClickCount(event.clickCount);
  return clickCount < 2
    ? false
    : previousClickCount === 0 || previousClickCount === clickCount || previousClickCount + 1 === clickCount;
}
__name(isDoubleClickOfPreviousClick, "isDoubleClickOfPreviousClick");
