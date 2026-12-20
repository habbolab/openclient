var MouseEventProcessor = class MouseEventProcessor {
  static {
    __name(this, "MouseEventProcessor");
  }
  static _mouseCursorTypes = null;
  static _mouseCursorStates = null;
  static GLOBAL_POINT = new FlashPoint();
  _lastEventPosition = new FlashPoint();
  _lastClickTarget = null;
  _lastMouseDownTarget = null;
  _clickAwayTarget = null;
  _entityUnderCursor = null;
  _renderer = null;
  _desktopWindow = null;
  _eventTrackers = [];
  _disposed = false;
  constructor() {
    if (MouseEventProcessor._mouseCursorTypes == null) {
      MouseEventProcessor._mouseCursorTypes = [];
      MouseEventProcessor._mouseCursorTypes[0] = MouseCursorType.ARROW_LINK;
      MouseEventProcessor._mouseCursorTypes[1] = MouseCursorType.DEFAULT;
      MouseEventProcessor._mouseCursorTypes[2] = MouseCursorType.ARROW_LINK;
      MouseEventProcessor._mouseCursorTypes[3] = MouseCursorType.ARROW_LINK;
      MouseEventProcessor._mouseCursorTypes[4] = MouseCursorType.ARROW_LINK;
      MouseEventProcessor._mouseCursorTypes[5] = MouseCursorType.DEFAULT;
      MouseEventProcessor._mouseCursorTypes[6] = MouseCursorType.ARROW_LINK;
    }
    if (MouseEventProcessor._mouseCursorStates == null) {
      MouseEventProcessor._mouseCursorStates = [];
      MouseEventProcessor._mouseCursorStates[0] = WindowState.WINDOW_STATE_ACTIVE;
      MouseEventProcessor._mouseCursorStates[1] = WindowState.WINDOW_STATE_FOCUSED;
      MouseEventProcessor._mouseCursorStates[2] = WindowState.WINDOW_STATE_HOVERING;
      MouseEventProcessor._mouseCursorStates[3] = WindowState.WINDOW_STATE_LOCKED;
      MouseEventProcessor._mouseCursorStates[4] = WindowState.WINDOW_STATE_SELECTED;
      MouseEventProcessor._mouseCursorStates[5] = WindowState.WINDOW_STATE_PRESSED;
      MouseEventProcessor._mouseCursorStates[6] = WindowState.WINDOW_STATE_DISABLED;
    }
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._disposed = true;
  }
  static setMouseCursorByState(state, cursorType) {
    let mouseCursorStates = MouseEventProcessor._mouseCursorStates ?? [];
    let mouseCursorTypes = MouseEventProcessor._mouseCursorTypes ?? [];
    let index = mouseCursorStates.indexOf(state);
    if (index > -1) {
      mouseCursorTypes[index] = cursorType;
    }
  }
  static getMouseCursorByState(state) {
    let mouseCursorStates = MouseEventProcessor._mouseCursorStates ?? [];
    let mouseCursorTypes = MouseEventProcessor._mouseCursorTypes ?? [];
    let index = mouseCursorStates.length;
    for (; index-- > 0;) if ((state & mouseCursorStates[index]) > 0) return mouseCursorTypes[index];
    return MouseCursorType.DEFAULT;
  }
  process(eventProcessorState, eventQueue) {
    if (eventQueue.length === 0) return;
    this._desktopWindow = eventProcessorState.desktop;
    this._entityUnderCursor = eventProcessorState.hoverWindow;
    this._lastClickTarget = eventProcessorState.lastClickTarget;
    this._lastMouseDownTarget = eventProcessorState.lastMouseDownTarget;
    this._clickAwayTarget = eventProcessorState.clickAwayTarget;
    this._renderer = eventProcessorState.renderer;
    this._eventTrackers = eventProcessorState.eventTrackers;
    eventQueue.begin();
    let mouseEvent;
    let windowsUnderPoint = null;
    this._lastEventPosition.x = -1;
    this._lastEventPosition.y = -1;
    let cursorType = MouseCursorType.DEFAULT;
    for (; (mouseEvent = eventQueue.next()), mouseEvent != null;) {
      if (mouseEvent.stageX !== this._lastEventPosition.x || mouseEvent.stageY !== this._lastEventPosition.y) {
        this._lastEventPosition.x = mouseEvent.stageX;
        this._lastEventPosition.y = mouseEvent.stageY;
        windowsUnderPoint = [];
        this._desktopWindow.groupParameterFilteredChildrenUnderPoint(
          this._lastEventPosition,
          windowsUnderPoint,
          WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
        );
      }
      let count = windowsUnderPoint?.length ?? 0;
      if (count === 0)
        if (
          mouseEvent.type === FlashMouseEvent.MOUSE_MOVE &&
          this._entityUnderCursor &&
          this._desktopWindow &&
          this._entityUnderCursor !== this._desktopWindow &&
          !this._entityUnderCursor.disposed
        ) {
          this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
          let outEvent = WindowMouseEvent.allocate(
            WindowMouseEvent.OUT,
            this._entityUnderCursor,
            null,
            mouseEvent.stageX - MouseEventProcessor.GLOBAL_POINT.x,
            mouseEvent.stageY - MouseEventProcessor.GLOBAL_POINT.y,
            mouseEvent.stageX,
            mouseEvent.stageY,
            mouseEvent.altKey,
            mouseEvent.ctrlKey,
            mouseEvent.shiftKey,
            mouseEvent.buttonDown,
            mouseEvent.delta,
          );
          this._entityUnderCursor.update(this._entityUnderCursor, outEvent);
          this._entityUnderCursor = this._desktopWindow;
          outEvent.recycle();
        } else if (mouseEvent.type === FlashMouseEvent.MOUSE_DOWN) {
          this._desktopWindow.getActiveWindow()?.deactivate();
        }
      if (
        mouseEvent.type === FlashMouseEvent.MOUSE_UP &&
        this._lastMouseDownTarget != null &&
        (windowsUnderPoint?.indexOf(this._lastMouseDownTarget) ?? -1) === -1
      ) {
        windowsUnderPoint ??= [];
        windowsUnderPoint.push(this._lastMouseDownTarget);
        count++;
      }
      let handled = false;
      for (; --count > -1;) {
        let hitWindow = this.passMouseEvent(windowsUnderPoint[count], mouseEvent);
        if (!(hitWindow == null || !hitWindow.visible)) {
          if (mouseEvent.type === FlashMouseEvent.MOUSE_MOVE) {
            this.handleEntityUnderCursorChange(hitWindow, mouseEvent);
          }
          if (mouseEvent.type === FlashMouseEvent.MOUSE_DOWN) {
            this.dispatchClickAway(hitWindow, mouseEvent);
            this._clickAwayTarget = hitWindow;
          }
          if (!handled && !this.isEventProcessorWindow(hitWindow) && !WindowTypeGuards.isFrameController(hitWindow)) {
            let parent = hitWindow.parent;
            for (; !handled && parent && !parent.disposed && !WindowTypeGuards.isFrameController(parent);) {
              if (this.isEventProcessorWindow(parent)) {
                let convertedEvent = MouseEventProcessor.convertMouseEventType(mouseEvent, parent, hitWindow);
                handled = parent.process(convertedEvent);
                convertedEvent.recycle();
              }
              parent = parent.parent;
            }
          }
          false;
          if (this.hasMouseCursorByState(this._entityUnderCursor))
            try {
              if (this._entityUnderCursor.interactiveCursorDisabled) {
                cursorType = MouseCursorType.DEFAULT;
              } else {
                cursorType = this._entityUnderCursor.getMouseCursorByState(this._entityUnderCursor.state);
                if (cursorType === MouseCursorType.DEFAULT) {
                  cursorType = MouseEventProcessor.getMouseCursorByState(this._entityUnderCursor.state);
                }
              }
            } catch {
              cursorType = MouseCursorType.DEFAULT;
            }
          if (hitWindow !== this._desktopWindow) {
            mouseEvent.stopPropagation();
            eventQueue.remove();
          }
          break;
        }
      }
    }
    eventQueue.end();
    MouseCursorControl.type = cursorType;
    eventProcessorState.desktop = this._desktopWindow;
    eventProcessorState.hoverWindow = this._entityUnderCursor;
    eventProcessorState.lastClickTarget = this._lastClickTarget;
    eventProcessorState.lastMouseDownTarget = this._lastMouseDownTarget;
    eventProcessorState.clickAwayTarget = this._clickAwayTarget;
    eventProcessorState.renderer = this._renderer;
    eventProcessorState.eventTrackers = this._eventTrackers;
  }
  handleEntityUnderCursorChange(entityUnderCursor, mouseEvent) {
    if (entityUnderCursor !== this._entityUnderCursor) {
      if (this._entityUnderCursor && !this._entityUnderCursor.disposed) {
        this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let outEvent = WindowMouseEvent.allocate(
          WindowMouseEvent.OUT,
          this._entityUnderCursor,
          entityUnderCursor,
          mouseEvent.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          mouseEvent.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          mouseEvent.stageX,
          mouseEvent.stageY,
          mouseEvent.altKey,
          mouseEvent.ctrlKey,
          mouseEvent.shiftKey,
          mouseEvent.buttonDown,
          mouseEvent.delta,
        );
        this._entityUnderCursor.update(this._entityUnderCursor, outEvent);
        outEvent.recycle();
      }
      if (!entityUnderCursor.disposed) {
        entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let overEvent = WindowMouseEvent.allocate(
          WindowMouseEvent.OVER,
          entityUnderCursor,
          null,
          mouseEvent.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          mouseEvent.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          mouseEvent.stageX,
          mouseEvent.stageY,
          mouseEvent.altKey,
          mouseEvent.ctrlKey,
          mouseEvent.shiftKey,
          mouseEvent.buttonDown,
          mouseEvent.delta,
        );
        entityUnderCursor.update(entityUnderCursor, overEvent);
        overEvent.recycle();
        this._entityUnderCursor = entityUnderCursor;
      }
    }
  }
  dispatchClickAway(target, mouseEvent) {
    if (this._clickAwayTarget == null || this._clickAwayTarget.disposed || target === this._clickAwayTarget) return;
    let clickAwayEvent = WindowMouseEvent.allocate(
      WindowMouseEvent.CLICK_AWAY,
      this._clickAwayTarget,
      target,
      Number.NaN,
      Number.NaN,
      mouseEvent.stageX,
      mouseEvent.stageY,
      mouseEvent.altKey,
      mouseEvent.ctrlKey,
      mouseEvent.shiftKey,
      mouseEvent.buttonDown,
      mouseEvent.delta,
    );
    this._clickAwayTarget.update(this._clickAwayTarget, clickAwayEvent);
    clickAwayEvent.recycle();
  }
  passMouseEvent(windowController, mouseEvent, stopAtTarget = false) {
    if (windowController.disposed) return null;
    if (
      windowController.testStateFlag(WindowState.WINDOW_STATE_DISABLED) &&
      mouseEvent.type === FlashMouseEvent.MOUSE_MOVE &&
      windowController instanceof RegionController
    )
      return windowController;
    if (windowController.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return null;
    let skipIntersectionTest = false;
    let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
    windowController.convertPointFromGlobalToLocalSpace(flashPoint);
    windowController.debug = false;
    this._renderer.debug = false;
    false;
    if (mouseEvent.type === FlashMouseEvent.MOUSE_UP) {
      if (this._lastMouseDownTarget == null) {
        this._lastClickTarget = null;
        return null;
      }
      if (windowController !== this._lastMouseDownTarget) {
        if (this._lastMouseDownTarget && !this._lastMouseDownTarget.disposed) {
          let mouseUpEvent = MouseEventProcessor.convertMouseEventType(
            new FlashMouseEvent(
              FlashMouseEvent.MOUSE_UP,
              false,
              true,
              mouseEvent.localX,
              mouseEvent.localY,
              null,
              mouseEvent.ctrlKey,
              mouseEvent.altKey,
              mouseEvent.shiftKey,
              mouseEvent.buttonDown,
              mouseEvent.delta,
              mouseEvent.stageX,
              mouseEvent.stageY,
              mouseEvent.clickCount,
            ),
            this._lastMouseDownTarget,
            windowController,
          );
          this._lastMouseDownTarget.update(this._lastMouseDownTarget, mouseUpEvent);
          this._lastClickTarget = null;
          if (windowController.disposed) return null;
        }
      } else skipIntersectionTest = !windowController.hitTestLocalPoint(flashPoint);
      this._lastMouseDownTarget = null;
    }
    if (!skipIntersectionTest) {
      if (windowController.ignoreMouseEvents) return null;
      let drawBufferForRenderable = this._renderer.getDrawBufferForRenderable(windowController);
      if (!windowController.validateLocalPointIntersection(flashPoint, drawBufferForRenderable)) return null;
    }
    if (
      windowController.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) &&
      windowController.parent != null
    )
      return this.passMouseEvent(windowController.parent, mouseEvent);
    if (!stopAtTarget)
      switch (mouseEvent.type) {
        case FlashMouseEvent.MOUSE_DOWN:
          this._lastClickTarget = windowController;
          this._lastMouseDownTarget = windowController;
          break;
        case FlashMouseEvent.CLICK:
          if (this._lastClickTarget !== windowController) {
            this._lastClickTarget = null;
            return null;
          }
          this._lastClickTarget = null;
          break;
        case FlashMouseEvent.DOUBLE_CLICK:
          if (this._lastClickTarget !== windowController) {
            this._lastClickTarget = null;
            return null;
          }
          this._lastClickTarget = null;
          break;
      }
    let eventTypes = [];
    if (mouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
      eventTypes.push(FlashMouseEvent.CLICK);
    }
    eventTypes.push(mouseEvent.type);
    let handled = false;
    for (let eventType of eventTypes) {
      let windowEvent = MouseEventProcessor.convertMouseEventType(mouseEvent, windowController, null, eventType);
      if (windowController.update(windowController, windowEvent)) {
        handled = true;
      }
      for (let tracker of this._eventTrackers) tracker.eventReceived(windowEvent, windowController);
      windowEvent.recycle();
    }
    let isWheel =
      mouseEvent.type === FlashMouseEvent.MOUSE_WHEEL || mouseEvent.type === FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL;
    return !handled &&
      !stopAtTarget &&
      windowController.parent &&
      (!isWheel || !WindowTypeGuards.isFrameController(windowController))
      ? this.passMouseEvent(windowController.parent, mouseEvent)
      : windowController;
  }
  static convertMouseEventType(mouseEvent, target, relatedTarget, eventType = null) {
    let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
    target.convertPointFromGlobalToLocalSpace(flashPoint);
    let sourceType = eventType ?? mouseEvent.type;
    let windowEventType;
    switch (sourceType) {
      case FlashMouseEvent.MOUSE_MOVE:
        windowEventType = WindowMouseEvent.MOVE;
        break;
      case FlashMouseEvent.MOUSE_OVER:
        windowEventType = WindowMouseEvent.OVER;
        break;
      case FlashMouseEvent.MOUSE_OUT:
        windowEventType = WindowMouseEvent.OUT;
        break;
      case "rollOut":
        windowEventType = WindowMouseEvent.ROLL_OUT;
        break;
      case "rollOver":
        windowEventType = WindowMouseEvent.ROLL_OVER;
        break;
      case FlashMouseEvent.CLICK:
        windowEventType = WindowMouseEvent.CLICK;
        break;
      case FlashMouseEvent.RIGHT_CLICK:
        windowEventType = WindowMouseEvent.RIGHT_CLICK;
        break;
      case FlashMouseEvent.DOUBLE_CLICK:
        windowEventType = WindowMouseEvent.DOUBLE_CLICK;
        break;
      case FlashMouseEvent.MOUSE_DOWN:
        windowEventType = WindowMouseEvent.DOWN;
        break;
      case FlashMouseEvent.MOUSE_UP: {
        windowEventType =
          flashPoint.x > -1 && flashPoint.y > -1 && flashPoint.x < target.width && flashPoint.y < target.height
            ? WindowMouseEvent.UP
            : WindowMouseEvent.UP_OUTSIDE;
        break;
      }
      case FlashMouseEvent.MOUSE_WHEEL:
        windowEventType = WindowMouseEvent.WHEEL;
        break;
      case FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL:
        windowEventType = WindowMouseEvent.WHEEL_HORIZONTAL;
        break;
      default:
        windowEventType = WindowEvent.UNKNOWN;
    }
    return WindowMouseEvent.allocate(
      windowEventType,
      target,
      relatedTarget,
      flashPoint.x,
      flashPoint.y,
      mouseEvent.stageX,
      mouseEvent.stageY,
      mouseEvent.altKey,
      mouseEvent.ctrlKey,
      mouseEvent.shiftKey,
      mouseEvent.buttonDown,
      mouseEvent.delta,
    );
  }
  isEventProcessorWindow(windowController) {
    return typeof windowController.process == "function";
  }
  hasMouseCursorByState(windowController) {
    return windowController != null && typeof windowController.getMouseCursorByState == "function";
  }
};
