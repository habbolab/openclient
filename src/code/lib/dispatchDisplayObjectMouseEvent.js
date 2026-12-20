function dispatchDisplayObjectMouseEvent(i, e, t, r, a, s, o) {
  let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(i, t, r);
  if (deepestDisplayObjectAtPoint == null) return false;
  let c = deepestDisplayObjectAtPoint;
  for (; c != null && c !== i;) {
    if ((c.mouseEnabled ?? true) && hasDisplayMouseInteraction(c, e, false, true))
      return dispatchDisplayObjectMouseEventToTarget(deepestDisplayObjectAtPoint, e, t, r, a, s, o, true, i);
    c = c.parent ?? null;
  }
  return false;
}
__name(dispatchDisplayObjectMouseEvent, "dispatchDisplayObjectMouseEvent");
function dispatchExclusiveDisplayMouseEvent(i, e, t, r, a, s, o) {
  let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(i, t, r);
  return deepestDisplayObjectAtPoint == null ||
    !isExclusiveDisplayMouseTarget(deepestDisplayObjectAtPoint) ||
    shouldPropagateExclusiveDisplayMouseEvent(deepestDisplayObjectAtPoint, e, t, r)
    ? false
    : dispatchDisplayObjectMouseEventToTarget(deepestDisplayObjectAtPoint, e, t, r, a, s, o, false, i);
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
