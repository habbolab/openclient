function isScrollbarWindowForItemList(window) {
  if (window === null) return false;
  let candidate = window;
  return "scrollH" in candidate && "scrollV" in candidate && "horizontal" in candidate;
}
__name(isScrollbarWindowForItemList, "isScrollbarWindowForItemGrid");
