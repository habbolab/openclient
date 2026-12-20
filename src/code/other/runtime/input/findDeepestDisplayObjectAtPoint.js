function findDeepestDisplayObjectAtPoint(i, e, t) {
  let displayChildren = i.getDisplayChildren?.() ?? [];
  for (let i = displayChildren.length - 1; i >= 0; i--) {
    let s = displayChildren[i];
    if (!(!isDisplayObjectVisible(s) || !displayObjectContainsStagePoint(s, e, t))) {
      if (s.mouseChildren !== false) {
        let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(s, e, t);
        if (deepestDisplayObjectAtPoint != null) return deepestDisplayObjectAtPoint;
      }
      if (s.mouseEnabled !== false && s.hasDisplayObject !== false) return s;
    }
  }
  return null;
}
__name(findDeepestDisplayObjectAtPoint, "findDeepestDisplayObjectAtPoint");
function dispatchDisplayObjectMouseEventToTarget(i, e, t, r, a, s, o, d, c) {
  let flashMouseEvent = new FlashMouseEvent(
    e,
    false,
    false,
    t,
    r,
    null,
    isShortcutModifierPressed(a),
    a.altKey,
    a.shiftKey,
    s,
    o,
    t,
    r,
    a.detail,
  );
  flashMouseEvent.target = i;
  let l = i;
  let b = false;
  let _ = false;
  for (; l != null;) {
    l.dispatchEvent?.(flashMouseEvent);
    _ ||= l === c;
    if (flashMouseEvent.isPropagationStopped || flashMouseEvent.isImmediatePropagationStopped) {
      b = true;
      break;
    }
    l = l.parent ?? null;
  }
  return d ? b || _ : true;
}
__name(dispatchDisplayObjectMouseEventToTarget, "dispatchDisplayObjectMouseEventToTarget");
function findDisplayMouseTarget(i, e, t, r, a, s = false) {
  let displayChildren = i.getDisplayChildren?.() ?? [];
  for (let i = displayChildren.length - 1; i >= 0; i--) {
    let c = displayChildren[i];
    if (!(!isDisplayObjectVisible(c) || !displayObjectContainsStagePoint(c, e, t))) {
      if (c.mouseChildren !== false) {
        let displayMouseTarget = findDisplayMouseTarget(c, e, t, r, a, s);
        if (displayMouseTarget != null) return displayMouseTarget;
      }
      if ((c.mouseEnabled ?? true) && hasDisplayMouseInteraction(c, r, a, s)) return c;
    }
  }
  return null;
}
__name(findDisplayMouseTarget, "findDisplayMouseTarget");
function shouldDispatchExclusiveDisplayMouseEvent(i) {
  return (
    i === FlashMouseEvent.CLICK ||
    i === FlashMouseEvent.DOUBLE_CLICK ||
    i === FlashMouseEvent.MOUSE_DOWN ||
    i === FlashMouseEvent.MOUSE_MOVE ||
    i === FlashMouseEvent.MOUSE_OVER ||
    i === FlashMouseEvent.MOUSE_UP ||
    i === FlashMouseEvent.MOUSE_WHEEL
  );
}
__name(shouldDispatchExclusiveDisplayMouseEvent, "shouldDispatchExclusiveDisplayMouseEvent");
function hasDisplayMouseInteraction(i, e, t, r) {
  return r && i.isClickBridged?.() !== true
    ? false
    : i.hasEventListener?.(e) === true
      ? true
      : t
        ? i.hasEventListener?.(FlashMouseEvent.CLICK) === true ||
          i.hasEventListener?.(FlashMouseEvent.DOUBLE_CLICK) === true ||
          i.hasEventListener?.(FlashMouseEvent.MOUSE_DOWN) === true ||
          i.hasEventListener?.(FlashMouseEvent.MOUSE_MOVE) === true ||
          i.hasEventListener?.(FlashMouseEvent.MOUSE_OUT) === true ||
          i.hasEventListener?.(FlashMouseEvent.MOUSE_OVER) === true ||
          i.hasEventListener?.(FlashMouseEvent.MOUSE_UP) === true ||
          i.hasEventListener?.(FlashMouseEvent.MOUSE_WHEEL) === true
        : false;
}
__name(hasDisplayMouseInteraction, "hasDisplayMouseInteraction");
