function dispatchFrameEventToBranch(canvas, stage) {
  let textContextMenu = createTextContextMenu(canvas, stage);
  let mouseButtonDown = false;
  let primaryPointer = null;
  let secondaryPointer = null;
  let pinchDistance = 0;
  let touchPointerSeen = false;
  let pinchActive = false;
  let distanceBetween = __name(
    (pointerA, pointerB) => Math.hypot(pointerA.clientX - pointerB.clientX, pointerA.clientY - pointerB.clientY),
    "distanceBetween",
  );
  let dispatchMouseEvent = __name((type, domEvent, options) => {
    let canvasPoint = resolveCanvasPoint(canvas, domEvent, stage);
    let stageX = options?.stageX ?? canvasPoint.x;
    let stageY = options?.stageY ?? canvasPoint.y;
    let localX = stageX;
    let localY = stageY;
    stage.setMousePosition(stageX, stageY);
    if (type === FlashMouseEvent.MOUSE_WHEEL && stage.hasCaptureListener(type)) {
      let flashMouseEvent = new FlashMouseEvent(
        type,
        true,
        false,
        localX,
        localY,
        null,
        isShortcutModifierPressed(domEvent),
        domEvent.altKey,
        domEvent.shiftKey,
        mouseButtonDown,
        options?.delta ?? 0,
        stageX,
        stageY,
        domEvent.detail,
      );
      flashMouseEvent.target = findDeepestDisplayObjectAtPoint(stage, stageX, stageY) ?? stage;
      stage.dispatchCaptureEvent(flashMouseEvent);
      if (flashMouseEvent.isPropagationStopped) return;
    }
    let handledExclusively =
      shouldDispatchExclusiveDisplayMouseEvent(type) &&
      dispatchExclusiveDisplayMouseEvent(stage, type, stageX, stageY, domEvent, mouseButtonDown, options?.delta ?? 0);
    let handledByDisplayObject =
      !handledExclusively &&
      (type === FlashMouseEvent.CLICK || type === FlashMouseEvent.DOUBLE_CLICK) &&
      dispatchDisplayObjectMouseEvent(stage, type, stageX, stageY, domEvent, mouseButtonDown, options?.delta ?? 0);
    if (!(handledExclusively || handledByDisplayObject)) {
      stage.dispatchEvent(
        new FlashMouseEvent(
          type,
          false,
          false,
          localX,
          localY,
          null,
          isShortcutModifierPressed(domEvent),
          domEvent.altKey,
          domEvent.shiftKey,
          mouseButtonDown,
          options?.delta ?? 0,
          stageX,
          stageY,
          domEvent.detail,
        ),
      );
    }
  }, "dispatchMouseEvent");
  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "mouse") {
        if (primaryPointer == null && secondaryPointer == null) {
          touchPointerSeen = false;
          pinchActive = false;
        }
        return;
      }
      if (
        !(event.button !== 0 || secondaryPointer != null) &&
        !(event.pointerType !== "touch" && event.pointerType !== "pen")
      ) {
        if (primaryPointer != null) {
          if (
            pinchActive ||
            event.pointerType !== "touch" ||
            primaryPointer.pointerType !== "touch" ||
            event.pointerId === primaryPointer.pointerId
          )
            return;
          event.preventDefault();
          stage.dispatchEvent(new FlashEvent(FlashMouseEvent.POINTER_CANCEL));
          dispatchMouseEvent(FlashMouseEvent.MOUSE_UP, primaryPointer);
          mouseButtonDown = false;
          secondaryPointer = event;
          pinchDistance = distanceBetween(primaryPointer, secondaryPointer);
          pinchActive = true;
        } else {
          if (!event.isPrimary) return;
          event.preventDefault();
          touchPointerSeen = true;
          pinchActive = false;
          primaryPointer = event;
          let canvasPoint = resolveCanvasPoint(canvas, event, stage);
          updateFocusedTextFieldOnMouseDown(stage, canvasPoint.x, canvasPoint.y);
          dispatchMouseEvent(FlashMouseEvent.MOUSE_MOVE, event);
          mouseButtonDown = true;
          dispatchMouseEvent(FlashMouseEvent.MOUSE_DOWN, event);
        }
        try {
          canvas.setPointerCapture?.(event.pointerId);
        } catch {}
      }
    },
    { passive: false },
  );
  canvas.addEventListener("pointermove", (event) => {
    if (primaryPointer?.pointerId === event.pointerId) primaryPointer = event;
    else if (secondaryPointer?.pointerId === event.pointerId) secondaryPointer = event;
    else return;
    if (!pinchActive) {
      dispatchMouseEvent(FlashMouseEvent.MOUSE_MOVE, event);
      return;
    }
    if (primaryPointer == null || secondaryPointer == null) return;
    let distance = distanceBetween(primaryPointer, secondaryPointer);
    if (Math.abs(distance - pinchDistance) < 12 || (distance < pinchDistance * 1.5 && distance > pinchDistance / 1.5))
      return;
    let direction = Math.sign(distance - pinchDistance);
    pinchDistance = distance;
    dispatchMouseEvent(
      FlashMouseEvent.MOUSE_WHEEL,
      new WheelEvent("wheel", {
        clientX: (primaryPointer.clientX + secondaryPointer.clientX) / 2,
        clientY: (primaryPointer.clientY + secondaryPointer.clientY) / 2,
        ctrlKey: true,
      }),
      { delta: direction },
    );
  });
  let finishTouch = __name((event) => {
    if (primaryPointer?.pointerId === event.pointerId) {
      if (!pinchActive) {
        dispatchMouseEvent(FlashMouseEvent.MOUSE_UP, event);
        mouseButtonDown = false;
      }
      primaryPointer = null;
    } else {
      if (secondaryPointer?.pointerId === event.pointerId) {
        secondaryPointer = null;
      }
    }
  }, "finishTouch");
  canvas.addEventListener("pointerup", finishTouch);
  let cancelTouch = __name((event) => {
    if (primaryPointer?.pointerId === event.pointerId) {
      stage.dispatchEvent(new FlashEvent(FlashMouseEvent.POINTER_CANCEL));
      finishTouch(primaryPointer);
    } else {
      if (secondaryPointer?.pointerId === event.pointerId) {
        finishTouch(secondaryPointer);
      }
    }
  }, "cancelTouch");
  canvas.addEventListener("pointercancel", cancelTouch);
  canvas.addEventListener("lostpointercapture", cancelTouch);
  canvas.addEventListener("mousemove", (event) => {
    if (!(primaryPointer != null || secondaryPointer != null)) {
      dispatchMouseEvent(FlashMouseEvent.MOUSE_MOVE, event);
    }
  });
  canvas.addEventListener("mousedown", (event) => {
    if (touchPointerSeen) {
      event.preventDefault();
      return;
    }
    canvas.focus();
    if (event.button !== 0 || isMacControlClick(event)) return;
    let canvasPoint = resolveCanvasPoint(canvas, event, stage);
    updateFocusedTextFieldOnMouseDown(stage, canvasPoint.x, canvasPoint.y);
    mouseButtonDown = true;
    dispatchMouseEvent(FlashMouseEvent.MOUSE_DOWN, event);
  });
  canvas.addEventListener("mouseup", (event) => {
    if (!(touchPointerSeen || event.button !== 0 || (!mouseButtonDown && isMacControlClick(event)))) {
      dispatchMouseEvent(FlashMouseEvent.MOUSE_UP, event);
      mouseButtonDown = false;
    }
  });
  canvas.addEventListener("click", (event) => {
    if (!(event.button !== 0 || isMacControlClick(event) || (pinchActive && event.detail !== 0))) {
      dispatchMouseEvent(FlashMouseEvent.CLICK, event);
    }
  });
  canvas.addEventListener("dblclick", (event) => {
    if (!(event.button !== 0 || isMacControlClick(event) || pinchActive)) {
      dispatchMouseEvent(FlashMouseEvent.DOUBLE_CLICK, event);
    }
  });
  canvas.addEventListener("contextmenu", (event) => {
    if (!touchPointerSeen && (event.button === 2 || isMacControlClick(event))) {
      event.preventDefault();
      let { x: canvasX, y: canvasY } = resolveCanvasPoint(canvas, event, stage);
      let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(stage, canvasX, canvasY);
      if (
        deepestDisplayObjectAtPoint instanceof TextField &&
        deepestDisplayObjectAtPoint.replaceRangeWithText() &&
        textContextMenu(event, deepestDisplayObjectAtPoint)
      )
        return;
      dispatchMouseEvent(FlashMouseEvent.RIGHT_CLICK, event);
    }
  });
  canvas.addEventListener(
    "wheel",
    (event) => {
      let flashWheelEvent = resolveFlashWheelEvent(event);
      if (flashWheelEvent != null) {
        if (shouldSuppressBrowserCtrlWheelDefault(event)) {
          event.preventDefault();
        }
        dispatchMouseEvent(flashWheelEvent.type, event, { delta: flashWheelEvent.delta });
      }
    },
    { passive: false },
  );
  canvas.addEventListener("mouseenter", (event) => {
    dispatchMouseEvent(FlashMouseEvent.MOUSE_OVER, event);
  });
  canvas.addEventListener("mouseleave", () => {
    if (!(primaryPointer != null || secondaryPointer != null)) {
      mouseButtonDown = false;
      stage.dispatchEvent(new FlashEvent(FlashEvent.MOUSE_LEAVE));
      stage.dispatchEvent(new FlashMouseEvent(FlashMouseEvent.MOUSE_OUT, false, false));
    }
  });
  return () => pinchActive;
}
__name(dispatchFrameEventToBranch, "installMouseBridge");
function updateFocusedTextFieldOnMouseDown(stage, stageX, stageY) {
  let focus = stage.focus;
  let displayMouseTarget = findDisplayMouseTarget(stage, stageX, stageY, FlashMouseEvent.MOUSE_DOWN, false);
  let mouseDownTextField =
    displayMouseTarget instanceof TextField && displayMouseTarget.selectable ? displayMouseTarget : null;
  if (focus == null) {
    if (mouseDownTextField == null) {
      stage.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.MOUSE_FOCUS_CHANGE));
    }
    return;
  }
  if (focus instanceof TextField) {
    if (mouseDownTextField != null && mouseDownTextField !== focus) {
      stage.focus = mouseDownTextField;
      return;
    }
    if (!(displayObjectContainsStagePoint(focus, stageX, stageY) || focus.keepsFocusOnOutsideClick)) {
      stage.focus = null;
    }
  }
}
__name(updateFocusedTextFieldOnMouseDown, "updateFocusedTextFieldOnMouseDown");
