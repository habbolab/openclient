function dispatchDisplayObjectMouseEvent(root, eventType, x, y, event, modifiers, options) {
  let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(root, x, y);
  if (deepestDisplayObjectAtPoint == null) return false;
  let current = deepestDisplayObjectAtPoint;
  for (; current != null && current !== root;) {
    if ((current.mouseEnabled ?? true) && hasDisplayMouseInteraction(current, eventType, false, true))
      return dispatchDisplayObjectMouseEventToTarget(
        deepestDisplayObjectAtPoint,
        eventType,
        x,
        y,
        event,
        modifiers,
        options,
        true,
        root,
      );
    current = current.parent ?? null;
  }
  return false;
}
__name(dispatchDisplayObjectMouseEvent, "dispatchDisplayObjectMouseEvent");
function dispatchExclusiveDisplayMouseEvent(root, eventType, x, y, event, modifiers, options) {
  let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(root, x, y);
  return deepestDisplayObjectAtPoint == null ||
    !isExclusiveDisplayMouseTarget(deepestDisplayObjectAtPoint) ||
    shouldPropagateExclusiveDisplayMouseEvent(deepestDisplayObjectAtPoint, eventType, x, y)
    ? false
    : dispatchDisplayObjectMouseEventToTarget(
        deepestDisplayObjectAtPoint,
        eventType,
        x,
        y,
        event,
        modifiers,
        options,
        false,
        root,
      );
}
__name(dispatchExclusiveDisplayMouseEvent, "dispatchExclusiveDisplayMouseEvent");
function shouldPropagateExclusiveDisplayMouseEvent(target, eventType, x, y) {
  let current = target;
  for (; current != null;) {
    if (current.shouldPropagateExclusiveLauncherDisplayMouseEvent?.(eventType, x, y) === true) return true;
    current = current.parent ?? null;
  }
  return false;
}
__name(shouldPropagateExclusiveDisplayMouseEvent, "shouldPropagateExclusiveDisplayMouseEvent");
