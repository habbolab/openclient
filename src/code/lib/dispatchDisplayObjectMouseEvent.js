function dispatchDisplayObjectMouseEvent(i, e, t, r, a, s, o) {
  let d = findDeepestDisplayObjectAtPoint(i, t, r);
  if (d == null) return false;
  let c = d;
  for (; c != null && c !== i;) {
    if ((c.mouseEnabled ?? true) && hasDisplayMouseInteraction(c, e, false, true))
      return dispatchDisplayObjectMouseEventToTarget(d, e, t, r, a, s, o, true, i);
    c = c.parent ?? null;
  }
  return false;
}
__name(dispatchDisplayObjectMouseEvent, "dispatchDisplayObjectMouseEvent");
function dispatchExclusiveDisplayMouseEvent(i, e, t, r, a, s, o) {
  let d = findDeepestDisplayObjectAtPoint(i, t, r);
  return d == null || !isExclusiveDisplayMouseTarget(d) || shouldPropagateExclusiveDisplayMouseEvent(d, e, t, r)
    ? false
    : dispatchDisplayObjectMouseEventToTarget(d, e, t, r, a, s, o, false, i);
}
__name(dispatchExclusiveDisplayMouseEvent, "dispatchExclusiveDisplayMouseEvent");
function shouldPropagateExclusiveDisplayMouseEvent(i, e, t, r) {
  let a = i;
  for (; a != null;) {
    if (a.shouldPropagateExclusiveLauncherDisplayMouseEvent?.(e, t, r) === true) return true;
    a = a.parent ?? null;
  }
  return false;
}
__name(shouldPropagateExclusiveDisplayMouseEvent, "shouldPropagateExclusiveDisplayMouseEvent");
