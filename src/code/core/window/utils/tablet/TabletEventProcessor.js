var TabletEventProcessor = class extends MouseEventProcessor {
  static {
    __name(this, "TabletEventProcessor");
  }
  _lastTouchEventType = "";
  process(eventProcessorState, eventQueue) {
    if (eventQueue.length === 0) return;
    this._desktopWindow = eventProcessorState.desktop;
    this._entityUnderCursor = eventProcessorState.hoverWindow;
    this._lastClickTarget = eventProcessorState.lastClickTarget;
    this._renderer = eventProcessorState.renderer;
    this._eventTrackers = eventProcessorState.eventTrackers;
    eventQueue.begin();
    let touchEvent;
    let windowsUnderPoint = null;
    for (
      this._lastEventPosition.x = -1, this._lastEventPosition.y = -1;
      (touchEvent = eventQueue.next()), touchEvent != null;
    ) {
      if (touchEvent.stageX !== this._lastEventPosition.x || touchEvent.stageY !== this._lastEventPosition.y) {
        this._lastEventPosition.x = touchEvent.stageX;
        this._lastEventPosition.y = touchEvent.stageY;
        windowsUnderPoint = [];
        this._desktopWindow.groupParameterFilteredChildrenUnderPoint(
          this._lastEventPosition,
          windowsUnderPoint,
          WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
        );
      }
      let index = windowsUnderPoint?.length ?? 0;
      if (index === 0)
        if (
          touchEvent.type === FlashTouchEvent.TOUCH_MOVE &&
          this._entityUnderCursor &&
          this._desktopWindow &&
          this._entityUnderCursor !== this._desktopWindow &&
          !this._entityUnderCursor.disposed
        ) {
          this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
          let outEvent = this.allocateWindowTouchEvent(
            WindowTouchEvent.WINDOW_EVENT_TOUCH_OUT,
            this._entityUnderCursor,
            null,
            touchEvent.stageX - MouseEventProcessor.GLOBAL_POINT.x,
            touchEvent.stageY - MouseEventProcessor.GLOBAL_POINT.y,
            touchEvent.sizeX,
            touchEvent.sizeY,
            touchEvent.stageX,
            touchEvent.stageY,
            touchEvent.pressure,
            touchEvent.altKey,
            touchEvent.ctrlKey,
            touchEvent.shiftKey,
          );
          this._entityUnderCursor.update(this._entityUnderCursor, outEvent);
          this._entityUnderCursor = this._desktopWindow;
          outEvent.recycle();
        } else if (touchEvent.type === FlashTouchEvent.TOUCH_BEGIN) {
          this._desktopWindow?.getActiveWindow()?.deactivate();
        }
      for (; --index > -1;) {
        let hitWindow = this.passTouchEvent(windowsUnderPoint[index], touchEvent);
        if (!(hitWindow == null || !hitWindow.visible)) {
          if (touchEvent.type === FlashTouchEvent.TOUCH_MOVE) {
            this.updateTouchOverTarget(hitWindow, touchEvent);
          }
          false;
          if (hitWindow !== this._desktopWindow) {
            touchEvent.stopPropagation();
            eventQueue.remove();
          }
          break;
        }
      }
    }
    eventQueue.end();
    eventProcessorState.desktop = this._desktopWindow;
    eventProcessorState.hoverWindow = this._entityUnderCursor;
    eventProcessorState.lastClickTarget = this._lastClickTarget;
    eventProcessorState.renderer = this._renderer;
    eventProcessorState.eventTrackers = this._eventTrackers;
  }
  updateTouchOverTarget(entityUnderCursor, touchEvent) {
    if (entityUnderCursor !== this._entityUnderCursor) {
      if (this._entityUnderCursor && !this._entityUnderCursor.disposed) {
        this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let outEvent = this.allocateWindowTouchEvent(
          WindowTouchEvent.WINDOW_EVENT_TOUCH_OUT,
          this._entityUnderCursor,
          entityUnderCursor,
          touchEvent.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          touchEvent.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          touchEvent.sizeX,
          touchEvent.sizeY,
          touchEvent.stageX,
          touchEvent.stageY,
          touchEvent.pressure,
          touchEvent.altKey,
          touchEvent.ctrlKey,
          touchEvent.shiftKey,
        );
        this._entityUnderCursor.update(this._entityUnderCursor, outEvent);
        outEvent.recycle();
      }
      if (!entityUnderCursor.disposed) {
        entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let overEvent = this.allocateWindowTouchEvent(
          WindowTouchEvent.WINDOW_EVENT_TOUCH_OVER,
          entityUnderCursor,
          null,
          touchEvent.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          touchEvent.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          touchEvent.sizeX,
          touchEvent.sizeY,
          touchEvent.stageX,
          touchEvent.stageY,
          touchEvent.pressure,
          touchEvent.altKey,
          touchEvent.ctrlKey,
          touchEvent.shiftKey,
        );
        entityUnderCursor.update(entityUnderCursor, overEvent);
        overEvent.recycle();
        this._entityUnderCursor = entityUnderCursor;
      }
    }
  }
  passTouchEvent(lastClickTarget, touchEvent) {
    if (lastClickTarget.disposed || lastClickTarget.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return null;
    let flashPoint = new FlashPoint(touchEvent.stageX, touchEvent.stageY);
    lastClickTarget.convertPointFromGlobalToLocalSpace(flashPoint);
    if (lastClickTarget.ignoreMouseEvents) return null;
    let drawBufferForRenderable = this._renderer.getDrawBufferForRenderable(lastClickTarget);
    if (!lastClickTarget.validateLocalPointIntersection(flashPoint, drawBufferForRenderable)) return null;
    if (
      lastClickTarget.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) &&
      lastClickTarget.parent != null
    )
      return this.passTouchEvent(lastClickTarget.parent, touchEvent);
    if (touchEvent.type === FlashTouchEvent.TOUCH_TAP) {
      if (this._lastClickTarget !== lastClickTarget) return null;
      this._lastClickTarget = null;
    }
    let localPoint = new FlashPoint(touchEvent.stageX, touchEvent.stageY);
    lastClickTarget.convertPointFromGlobalToLocalSpace(localPoint);
    let passToParent = false;
    let windowEvent;
    if (this.isTouchAwareWindow(lastClickTarget)) {
      let touchEventType = this.convertToWindowTouchEventType(touchEvent.type);
      this._lastTouchEventType = touchEventType;
      windowEvent = this.allocateWindowTouchEvent(
        touchEventType,
        lastClickTarget,
        null,
        localPoint.x,
        localPoint.y,
        touchEvent.sizeX,
        touchEvent.sizeY,
        touchEvent.stageX,
        touchEvent.stageY,
        touchEvent.pressure,
        touchEvent.altKey,
        touchEvent.ctrlKey,
        touchEvent.shiftKey,
      );
    } else {
      let mouseEventType = this.convertToWindowMouseEventType(touchEvent.type);
      passToParent =
        mouseEventType === WindowMouseEvent.MOVE ||
        mouseEventType === WindowMouseEvent.DOWN ||
        mouseEventType === WindowMouseEvent.UP;
      windowEvent = WindowMouseEvent.allocate(
        mouseEventType,
        lastClickTarget,
        null,
        localPoint.x,
        localPoint.y,
        touchEvent.stageX,
        touchEvent.stageY,
        touchEvent.altKey,
        touchEvent.ctrlKey,
        touchEvent.shiftKey,
        true,
        0,
      );
    }
    if (passToParent) {
      let ancestor = lastClickTarget.parent;
      for (passToParent = false; ancestor;) {
        if (this.isTouchAwareWindow(ancestor)) {
          passToParent = true;
          break;
        }
        ancestor = ancestor.parent;
      }
    }
    let result = lastClickTarget;
    if ((!lastClickTarget.update(lastClickTarget, windowEvent) || passToParent) && lastClickTarget.parent) {
      result = this.passTouchEvent(lastClickTarget.parent, touchEvent);
    }
    windowEvent.recycle();
    if (touchEvent.type === FlashTouchEvent.TOUCH_BEGIN) {
      this._lastClickTarget = lastClickTarget;
    }
    return result;
  }
  convertToWindowTouchEventType(touchEventType) {
    switch (touchEventType) {
      case FlashTouchEvent.TOUCH_OVER:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_OVER;
      case FlashTouchEvent.TOUCH_MOVE:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_MOVE;
      case FlashTouchEvent.TOUCH_OUT:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_OUT;
      case FlashTouchEvent.TOUCH_ROLL_OUT:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_ROLL_OUT;
      case FlashTouchEvent.TOUCH_ROLL_OVER:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_ROLL_OVER;
      case FlashTouchEvent.TOUCH_BEGIN:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_BEGIN;
      case FlashTouchEvent.TOUCH_END:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_END;
      case FlashTouchEvent.TOUCH_TAP:
        return WindowTouchEvent.WINDOW_EVENT_TOUCH_TAP;
      default:
        return WindowEvent.UNKNOWN;
    }
  }
  convertToWindowMouseEventType(touchEventType) {
    switch (touchEventType) {
      case FlashTouchEvent.TOUCH_OVER:
        return WindowMouseEvent.OVER;
      case FlashTouchEvent.TOUCH_MOVE:
        return WindowMouseEvent.MOVE;
      case FlashTouchEvent.TOUCH_OUT:
        return WindowMouseEvent.OUT;
      case FlashTouchEvent.TOUCH_ROLL_OUT:
        return WindowMouseEvent.ROLL_OUT;
      case FlashTouchEvent.TOUCH_ROLL_OVER:
        return WindowMouseEvent.ROLL_OVER;
      case FlashTouchEvent.TOUCH_BEGIN:
        return WindowMouseEvent.DOWN;
      case FlashTouchEvent.TOUCH_END:
        return WindowMouseEvent.UP;
      case FlashTouchEvent.TOUCH_TAP:
        return WindowMouseEvent.CLICK;
      default:
        return WindowEvent.UNKNOWN;
    }
  }
  isTouchAwareWindow(window) {
    return window != null;
  }
  allocateWindowTouchEvent(
    type,
    window,
    relatedWindow,
    localX,
    localY,
    sizeX,
    sizeY,
    stageX,
    stageY,
    pressure,
    altKey,
    ctrlKey,
    shiftKey,
  ) {
    let windowEvent = WindowEvent.allocate(type, window, relatedWindow);
    windowEvent.localX = localX;
    windowEvent.localY = localY;
    windowEvent.sizeX = sizeX;
    windowEvent.sizeY = sizeY;
    windowEvent.stageX = stageX;
    windowEvent.stageY = stageY;
    windowEvent.pressure = pressure;
    windowEvent.altKey = altKey;
    windowEvent.ctrlKey = ctrlKey;
    windowEvent.shiftKey = shiftKey;
    return windowEvent;
  }
  isEventProcessorWindow(window) {
    return typeof window.process == "function";
  }
};
