function findDeepestDisplayObjectAtPoint(i, e, t) {
  let r = i.getDisplayChildren?.() ?? [];
  for (let a = r.length - 1; a >= 0; a--) {
    let s = r[a];
    if (!(!isDisplayObjectVisible(s) || !displayObjectContainsStagePoint(s, e, t))) {
      if (s.mouseChildren !== false) {
        let o = findDeepestDisplayObjectAtPoint(s, e, t);
        if (o != null) return o;
      }
      if (s.mouseEnabled !== false && s.hasDisplayObject !== false) return s;
    }
  }
  return null;
}
__name(findDeepestDisplayObjectAtPoint, "findDeepestDisplayObjectAtPoint");
function dispatchDisplayObjectMouseEventToTarget(i, e, t, r, a, s, o, d, c) {
  let f = new FlashMouseEvent(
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
  f.target = i;
  let l = i;
  let b = false;
  let _ = false;
  for (; l != null;) {
    l.dispatchEvent?.(f);
    _ ||= l === c;
    if (f.isPropagationStopped || f.isImmediatePropagationStopped) {
      b = true;
      break;
    }
    l = l.parent ?? null;
  }
  return d ? b || _ : true;
}
__name(dispatchDisplayObjectMouseEventToTarget, "dispatchDisplayObjectMouseEventToTarget");
function findDisplayMouseTarget(i, e, t, r, a, s = false) {
  let o = i.getDisplayChildren?.() ?? [];
  for (let d = o.length - 1; d >= 0; d--) {
    let c = o[d];
    if (!(!isDisplayObjectVisible(c) || !displayObjectContainsStagePoint(c, e, t))) {
      if (c.mouseChildren !== false) {
        let f = findDisplayMouseTarget(c, e, t, r, a, s);
        if (f != null) return f;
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
