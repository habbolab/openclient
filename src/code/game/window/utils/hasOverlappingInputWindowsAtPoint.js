function hasOverlappingInputWindowsAtPoint(i, e, t, r) {
  if (i == null) return false;
  let a = new FlashPoint(e, t);
  let s = typeof r == "number" ? [r] : r;
  for (let o of s) {
    let d = i.getDesktop(o);
    if (d == null) continue;
    let c = d;
    let f = [];
    c.groupParameterFilteredChildrenUnderPoint?.(a, f, WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR);
    if (f.length > 1) return true;
  }
  return false;
}
__name(hasOverlappingInputWindowsAtPoint, "hasOverlappingInputWindowsAtPoint");
