function hasOverlappingInputWindowsAtPoint(i, e, t, r) {
  if (i == null) return false;
  let flashPoint = new FlashPoint(e, t);
  let s = typeof r == "number" ? [r] : r;
  for (let o of s) {
    let desktop = i.getDesktop(o);
    if (desktop == null) continue;
    let c = desktop;
    let f = [];
    c.groupParameterFilteredChildrenUnderPoint?.(flashPoint, f, WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR);
    if (f.length > 1) return true;
  }
  return false;
}
__name(hasOverlappingInputWindowsAtPoint, "hasOverlappingInputWindowsAtPoint");
