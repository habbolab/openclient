function findDeepestDisplayObjectAtPoint(container, stageX, stageY) {
  let displayChildren = container.getDisplayChildren?.() ?? [];
  for (let i = displayChildren.length - 1; i >= 0; i--) {
    let child = displayChildren[i];
    if (!(!isDisplayObjectVisible(child) || !displayObjectContainsStagePoint(child, stageX, stageY))) {
      if (child.mouseChildren !== false) {
        let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(child, stageX, stageY);
        if (deepestDisplayObjectAtPoint != null) return deepestDisplayObjectAtPoint;
      }
      if (child.mouseEnabled !== false && child.hasDisplayObject !== false) return child;
    }
  }
  return null;
}
__name(findDeepestDisplayObjectAtPoint, "findDeepestDisplayObjectAtPoint");
function dispatchDisplayObjectMouseEventToTarget(
  target,
  type,
  stageX,
  stageY,
  domEvent,
  buttonDown,
  delta,
  reportStoppedOrRoot,
  root,
) {
  let flashMouseEvent = new FlashMouseEvent(
    type,
    false,
    false,
    stageX,
    stageY,
    null,
    isShortcutModifierPressed(domEvent),
    domEvent.altKey,
    domEvent.shiftKey,
    buttonDown,
    delta,
    stageX,
    stageY,
    domEvent.detail,
  );
  flashMouseEvent.target = target;
  let currentTarget = target;
  let propagationStopped = false;
  let reachedRoot = false;
  for (; currentTarget != null;) {
    currentTarget.dispatchEvent?.(flashMouseEvent);
    reachedRoot ||= currentTarget === root;
    if (flashMouseEvent.isPropagationStopped || flashMouseEvent.isImmediatePropagationStopped) {
      propagationStopped = true;
      break;
    }
    currentTarget = currentTarget.parent ?? null;
  }
  return reportStoppedOrRoot ? propagationStopped || reachedRoot : true;
}
__name(dispatchDisplayObjectMouseEventToTarget, "dispatchDisplayObjectMouseEventToTarget");
function findDisplayMouseTarget(container, stageX, stageY, eventType, matchAnyMouseListener, clickBridgedOnly = false) {
  let displayChildren = container.getDisplayChildren?.() ?? [];
  for (let i = displayChildren.length - 1; i >= 0; i--) {
    let child = displayChildren[i];
    if (!(!isDisplayObjectVisible(child) || !displayObjectContainsStagePoint(child, stageX, stageY))) {
      if (child.mouseChildren !== false) {
        let displayMouseTarget = findDisplayMouseTarget(
          child,
          stageX,
          stageY,
          eventType,
          matchAnyMouseListener,
          clickBridgedOnly,
        );
        if (displayMouseTarget != null) return displayMouseTarget;
      }
      if (
        (child.mouseEnabled ?? true) &&
        hasDisplayMouseInteraction(child, eventType, matchAnyMouseListener, clickBridgedOnly)
      )
        return child;
    }
  }
  return null;
}
__name(findDisplayMouseTarget, "findDisplayMouseTarget");
function shouldDispatchExclusiveDisplayMouseEvent(eventType) {
  return (
    eventType === FlashMouseEvent.CLICK ||
    eventType === FlashMouseEvent.DOUBLE_CLICK ||
    eventType === FlashMouseEvent.MOUSE_DOWN ||
    eventType === FlashMouseEvent.MOUSE_MOVE ||
    eventType === FlashMouseEvent.MOUSE_OVER ||
    eventType === FlashMouseEvent.MOUSE_UP ||
    eventType === FlashMouseEvent.MOUSE_WHEEL
  );
}
__name(shouldDispatchExclusiveDisplayMouseEvent, "shouldDispatchExclusiveDisplayMouseEvent");
function hasDisplayMouseInteraction(displayObject, eventType, matchAnyMouseListener, clickBridgedOnly) {
  return clickBridgedOnly && displayObject.isClickBridged?.() !== true
    ? false
    : displayObject.hasEventListener?.(eventType) === true
      ? true
      : matchAnyMouseListener
        ? displayObject.hasEventListener?.(FlashMouseEvent.CLICK) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.DOUBLE_CLICK) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.MOUSE_DOWN) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.MOUSE_MOVE) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.MOUSE_OUT) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.MOUSE_OVER) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.MOUSE_UP) === true ||
          displayObject.hasEventListener?.(FlashMouseEvent.MOUSE_WHEEL) === true
        : false;
}
__name(hasDisplayMouseInteraction, "hasDisplayMouseInteraction");
