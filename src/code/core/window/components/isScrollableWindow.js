function isScrollableWindow(i) {
  if (i === null) return false;
  let e = i;
  return "scrollH" in e && "scrollV" in e && "visibleRegion" in e && "scrollableRegion" in e;
}
__name(isScrollableWindow, "isScrollableWindow");
