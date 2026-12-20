function isScrollableWindow(window) {
  if (window === null) return false;
  let candidate = window;
  return (
    "scrollH" in candidate && "scrollV" in candidate && "visibleRegion" in candidate && "scrollableRegion" in candidate
  );
}
__name(isScrollableWindow, "isScrollableWindow");
