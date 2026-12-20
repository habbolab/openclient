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
  static setMouseCursorByState(e, t) {
    let mouseCursorStates = MouseEventProcessor._mouseCursorStates ?? [];
    let mouseCursorTypes = MouseEventProcessor._mouseCursorTypes ?? [];
    let index = mouseCursorStates.indexOf(e);
    if (index > -1) {
      mouseCursorTypes[index] = t;
    }
  }
  static getMouseCursorByState(e) {
    let mouseCursorStates = MouseEventProcessor._mouseCursorStates ?? [];
    let mouseCursorTypes = MouseEventProcessor._mouseCursorTypes ?? [];
    let a = mouseCursorStates.length;
    for (; a-- > 0;) if ((e & mouseCursorStates[a]) > 0) return mouseCursorTypes[a];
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
    let r;
    let a = null;
    this._lastEventPosition.x = -1;
    this._lastEventPosition.y = -1;
    let s = MouseCursorType.DEFAULT;
    for (; (r = eventQueue.next()), r != null;) {
      if (r.stageX !== this._lastEventPosition.x || r.stageY !== this._lastEventPosition.y) {
        this._lastEventPosition.x = r.stageX;
        this._lastEventPosition.y = r.stageY;
        a = [];
        this._desktopWindow.groupParameterFilteredChildrenUnderPoint(
          this._lastEventPosition,
          a,
          WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
        );
      }
      let o = a?.length ?? 0;
      if (o === 0)
        if (
          r.type === FlashMouseEvent.MOUSE_MOVE &&
          this._entityUnderCursor &&
          this._desktopWindow &&
          this._entityUnderCursor !== this._desktopWindow &&
          !this._entityUnderCursor.disposed
        ) {
          this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
          let c = WindowMouseEvent.allocate(
            WindowMouseEvent.OUT,
            this._entityUnderCursor,
            null,
            r.stageX - MouseEventProcessor.GLOBAL_POINT.x,
            r.stageY - MouseEventProcessor.GLOBAL_POINT.y,
            r.stageX,
            r.stageY,
            r.altKey,
            r.ctrlKey,
            r.shiftKey,
            r.buttonDown,
            r.delta,
          );
          this._entityUnderCursor.update(this._entityUnderCursor, c);
          this._entityUnderCursor = this._desktopWindow;
          c.recycle();
        } else if (r.type === FlashMouseEvent.MOUSE_DOWN) {
          this._desktopWindow.getActiveWindow()?.deactivate();
        }
      if (
        r.type === FlashMouseEvent.MOUSE_UP &&
        this._lastMouseDownTarget != null &&
        (a?.indexOf(this._lastMouseDownTarget) ?? -1) === -1
      ) {
        a ??= [];
        a.push(this._lastMouseDownTarget);
        o++;
      }
      let d = false;
      for (; --o > -1;) {
        let c = this.passMouseEvent(a[o], r);
        if (!(c == null || !c.visible)) {
          if (r.type === FlashMouseEvent.MOUSE_MOVE) {
            this.handleEntityUnderCursorChange(c, r);
          }
          if (r.type === FlashMouseEvent.MOUSE_DOWN) {
            this.dispatchClickAway(c, r);
            this._clickAwayTarget = c;
          }
          if (!d && !this.isEventProcessorWindow(c) && !WindowTypeGuards.isFrameController(c)) {
            let f = c.parent;
            for (; !d && f && !f.disposed && !WindowTypeGuards.isFrameController(f);) {
              if (this.isEventProcessorWindow(f)) {
                let l = MouseEventProcessor.convertMouseEventType(r, f, c);
                d = f.process(l);
                l.recycle();
              }
              f = f.parent;
            }
          }
          false;
          if (this.hasMouseCursorByState(this._entityUnderCursor))
            try {
              if (this._entityUnderCursor.interactiveCursorDisabled) {
                s = MouseCursorType.DEFAULT;
              } else {
                s = this._entityUnderCursor.getMouseCursorByState(this._entityUnderCursor.state);
                if (s === MouseCursorType.DEFAULT) {
                  s = MouseEventProcessor.getMouseCursorByState(this._entityUnderCursor.state);
                }
              }
            } catch {
              s = MouseCursorType.DEFAULT;
            }
          if (c !== this._desktopWindow) {
            r.stopPropagation();
            eventQueue.remove();
          }
          break;
        }
      }
    }
    eventQueue.end();
    MouseCursorControl.type = s;
    eventProcessorState.desktop = this._desktopWindow;
    eventProcessorState.hoverWindow = this._entityUnderCursor;
    eventProcessorState.lastClickTarget = this._lastClickTarget;
    eventProcessorState.lastMouseDownTarget = this._lastMouseDownTarget;
    eventProcessorState.clickAwayTarget = this._clickAwayTarget;
    eventProcessorState.renderer = this._renderer;
    eventProcessorState.eventTrackers = this._eventTrackers;
  }
  handleEntityUnderCursorChange(entityUnderCursor, t) {
    if (entityUnderCursor !== this._entityUnderCursor) {
      if (this._entityUnderCursor && !this._entityUnderCursor.disposed) {
        this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let r = WindowMouseEvent.allocate(
          WindowMouseEvent.OUT,
          this._entityUnderCursor,
          entityUnderCursor,
          t.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          t.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          t.stageX,
          t.stageY,
          t.altKey,
          t.ctrlKey,
          t.shiftKey,
          t.buttonDown,
          t.delta,
        );
        this._entityUnderCursor.update(this._entityUnderCursor, r);
        r.recycle();
      }
      if (!entityUnderCursor.disposed) {
        entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let r = WindowMouseEvent.allocate(
          WindowMouseEvent.OVER,
          entityUnderCursor,
          null,
          t.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          t.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          t.stageX,
          t.stageY,
          t.altKey,
          t.ctrlKey,
          t.shiftKey,
          t.buttonDown,
          t.delta,
        );
        entityUnderCursor.update(entityUnderCursor, r);
        r.recycle();
        this._entityUnderCursor = entityUnderCursor;
      }
    }
  }
  dispatchClickAway(e, t) {
    if (this._clickAwayTarget == null || this._clickAwayTarget.disposed || e === this._clickAwayTarget) return;
    let r = WindowMouseEvent.allocate(
      WindowMouseEvent.CLICK_AWAY,
      this._clickAwayTarget,
      e,
      Number.NaN,
      Number.NaN,
      t.stageX,
      t.stageY,
      t.altKey,
      t.ctrlKey,
      t.shiftKey,
      t.buttonDown,
      t.delta,
    );
    this._clickAwayTarget.update(this._clickAwayTarget, r);
    r.recycle();
  }
  passMouseEvent(windowController, mouseEvent, r = false) {
    if (windowController.disposed) return null;
    if (
      windowController.testStateFlag(WindowState.WINDOW_STATE_DISABLED) &&
      mouseEvent.type === FlashMouseEvent.MOUSE_MOVE &&
      windowController instanceof RegionController
    )
      return windowController;
    if (windowController.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return null;
    let a = false;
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
          let f = MouseEventProcessor.convertMouseEventType(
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
          this._lastMouseDownTarget.update(this._lastMouseDownTarget, f);
          this._lastClickTarget = null;
          if (windowController.disposed) return null;
        }
      } else a = !windowController.hitTestLocalPoint(flashPoint);
      this._lastMouseDownTarget = null;
    }
    if (!a) {
      if (windowController.ignoreMouseEvents) return null;
      let drawBufferForRenderable = this._renderer.getDrawBufferForRenderable(windowController);
      if (!windowController.validateLocalPointIntersection(flashPoint, drawBufferForRenderable)) return null;
    }
    if (
      windowController.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) &&
      windowController.parent != null
    )
      return this.passMouseEvent(windowController.parent, mouseEvent);
    if (!r)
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
    let o = [];
    if (mouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
      o.push(FlashMouseEvent.CLICK);
    }
    o.push(mouseEvent.type);
    let d = false;
    for (let f of o) {
      let l = MouseEventProcessor.convertMouseEventType(mouseEvent, windowController, null, f);
      if (windowController.update(windowController, l)) {
        d = true;
      }
      for (let b of this._eventTrackers) b.eventReceived(l, windowController);
      l.recycle();
    }
    let c =
      mouseEvent.type === FlashMouseEvent.MOUSE_WHEEL || mouseEvent.type === FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL;
    return !d && !r && windowController.parent && (!c || !WindowTypeGuards.isFrameController(windowController))
      ? this.passMouseEvent(windowController.parent, mouseEvent)
      : windowController;
  }
  static convertMouseEventType(mouseEvent, t, r, a = null) {
    let flashPoint = new FlashPoint(mouseEvent.stageX, mouseEvent.stageY);
    t.convertPointFromGlobalToLocalSpace(flashPoint);
    let o = a ?? mouseEvent.type;
    let d;
    switch (o) {
      case FlashMouseEvent.MOUSE_MOVE:
        d = WindowMouseEvent.MOVE;
        break;
      case FlashMouseEvent.MOUSE_OVER:
        d = WindowMouseEvent.OVER;
        break;
      case FlashMouseEvent.MOUSE_OUT:
        d = WindowMouseEvent.OUT;
        break;
      case "rollOut":
        d = WindowMouseEvent.ROLL_OUT;
        break;
      case "rollOver":
        d = WindowMouseEvent.ROLL_OVER;
        break;
      case FlashMouseEvent.CLICK:
        d = WindowMouseEvent.CLICK;
        break;
      case FlashMouseEvent.RIGHT_CLICK:
        d = WindowMouseEvent.RIGHT_CLICK;
        break;
      case FlashMouseEvent.DOUBLE_CLICK:
        d = WindowMouseEvent.DOUBLE_CLICK;
        break;
      case FlashMouseEvent.MOUSE_DOWN:
        d = WindowMouseEvent.DOWN;
        break;
      case FlashMouseEvent.MOUSE_UP: {
        d =
          flashPoint.x > -1 && flashPoint.y > -1 && flashPoint.x < t.width && flashPoint.y < t.height
            ? WindowMouseEvent.UP
            : WindowMouseEvent.UP_OUTSIDE;
        break;
      }
      case FlashMouseEvent.MOUSE_WHEEL:
        d = WindowMouseEvent.WHEEL;
        break;
      case FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL:
        d = WindowMouseEvent.WHEEL_HORIZONTAL;
        break;
      default:
        d = WindowEvent.UNKNOWN;
    }
    return WindowMouseEvent.allocate(
      d,
      t,
      r,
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
  isEventProcessorWindow(e) {
    return typeof e.process == "function";
  }
  hasMouseCursorByState(e) {
    return e != null && typeof e.getMouseCursorByState == "function";
  }
};
