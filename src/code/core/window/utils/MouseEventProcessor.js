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
    let r = MouseEventProcessor._mouseCursorStates ?? [];
    let a = MouseEventProcessor._mouseCursorTypes ?? [];
    let s = r.indexOf(e);
    if (s > -1) {
      a[s] = t;
    }
  }
  static getMouseCursorByState(e) {
    let t = MouseEventProcessor._mouseCursorStates ?? [];
    let r = MouseEventProcessor._mouseCursorTypes ?? [];
    let a = t.length;
    for (; a-- > 0;) if ((e & t[a]) > 0) return r[a];
    return MouseCursorType.DEFAULT;
  }
  process(e, t) {
    if (t.length === 0) return;
    this._desktopWindow = e.desktop;
    this._entityUnderCursor = e.entityUnderCursor;
    this._lastClickTarget = e.lastClickTarget;
    this._lastMouseDownTarget = e.lastMouseDownTarget;
    this._clickAwayTarget = e.clickAwayTarget;
    this._renderer = e.renderer;
    this._eventTrackers = e.eventTrackers;
    t.begin();
    let r;
    let a = null;
    this._lastEventPosition.x = -1;
    this._lastEventPosition.y = -1;
    let s = MouseCursorType.DEFAULT;
    for (; (r = t.next()), r != null;) {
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
            t.remove();
          }
          break;
        }
      }
    }
    t.end();
    MouseCursorControl.type = s;
    e.desktop = this._desktopWindow;
    e.entityUnderCursor = this._entityUnderCursor;
    e.lastClickTarget = this._lastClickTarget;
    e.lastMouseDownTarget = this._lastMouseDownTarget;
    e.clickAwayTarget = this._clickAwayTarget;
    e.renderer = this._renderer;
    e.eventTrackers = this._eventTrackers;
  }
  handleEntityUnderCursorChange(e, t) {
    if (e !== this._entityUnderCursor) {
      if (this._entityUnderCursor && !this._entityUnderCursor.disposed) {
        this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let r = WindowMouseEvent.allocate(
          WindowMouseEvent.OUT,
          this._entityUnderCursor,
          e,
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
      if (!e.disposed) {
        e.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let r = WindowMouseEvent.allocate(
          WindowMouseEvent.OVER,
          e,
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
        e.update(e, r);
        r.recycle();
        this._entityUnderCursor = e;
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
  passMouseEvent(e, t, r = false) {
    if (e.disposed) return null;
    if (
      e.testStateFlag(WindowState.WINDOW_STATE_DISABLED) &&
      t.type === FlashMouseEvent.MOUSE_MOVE &&
      e instanceof RegionController
    )
      return e;
    if (e.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return null;
    let a = false;
    let s = new FlashPoint(t.stageX, t.stageY);
    e.convertPointFromGlobalToLocalSpace(s);
    e.debug = false;
    this._renderer.debug = false;
    false;
    if (t.type === FlashMouseEvent.MOUSE_UP) {
      if (this._lastMouseDownTarget == null) {
        this._lastClickTarget = null;
        return null;
      }
      if (e !== this._lastMouseDownTarget) {
        if (this._lastMouseDownTarget && !this._lastMouseDownTarget.disposed) {
          let f = MouseEventProcessor.convertMouseEventType(
            new FlashMouseEvent(
              FlashMouseEvent.MOUSE_UP,
              false,
              true,
              t.localX,
              t.localY,
              null,
              t.ctrlKey,
              t.altKey,
              t.shiftKey,
              t.buttonDown,
              t.delta,
              t.stageX,
              t.stageY,
              t.clickCount,
            ),
            this._lastMouseDownTarget,
            e,
          );
          this._lastMouseDownTarget.update(this._lastMouseDownTarget, f);
          this._lastClickTarget = null;
          if (e.disposed) return null;
        }
      } else a = !e.hitTestLocalPoint(s);
      this._lastMouseDownTarget = null;
    }
    if (!a) {
      if (e.ignoreMouseEvents) return null;
      let f = this._renderer.getDrawBufferForRenderable(e);
      if (!e.validateLocalPointIntersection(s, f)) return null;
    }
    if (e.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) && e.parent != null)
      return this.passMouseEvent(e.parent, t);
    if (!r)
      switch (t.type) {
        case FlashMouseEvent.MOUSE_DOWN:
          this._lastClickTarget = e;
          this._lastMouseDownTarget = e;
          break;
        case FlashMouseEvent.CLICK:
          if (this._lastClickTarget !== e) {
            this._lastClickTarget = null;
            return null;
          }
          this._lastClickTarget = null;
          break;
        case FlashMouseEvent.DOUBLE_CLICK:
          if (this._lastClickTarget !== e) {
            this._lastClickTarget = null;
            return null;
          }
          this._lastClickTarget = null;
          break;
      }
    let o = [];
    if (t.type === FlashMouseEvent.DOUBLE_CLICK) {
      o.push(FlashMouseEvent.CLICK);
    }
    o.push(t.type);
    let d = false;
    for (let f of o) {
      let l = MouseEventProcessor.convertMouseEventType(t, e, null, f);
      if (e.update(e, l)) {
        d = true;
      }
      for (let b of this._eventTrackers) b.eventReceived(l, e);
      l.recycle();
    }
    let c = t.type === FlashMouseEvent.MOUSE_WHEEL || t.type === FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL;
    return !d && !r && e.parent && (!c || !WindowTypeGuards.isFrameController(e))
      ? this.passMouseEvent(e.parent, t)
      : e;
  }
  static convertMouseEventType(e, t, r, a = null) {
    let s = new FlashPoint(e.stageX, e.stageY);
    t.convertPointFromGlobalToLocalSpace(s);
    let o = a ?? e.type;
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
        d = s.x > -1 && s.y > -1 && s.x < t.width && s.y < t.height ? WindowMouseEvent.UP : WindowMouseEvent.UP_OUTSIDE;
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
      s.x,
      s.y,
      e.stageX,
      e.stageY,
      e.altKey,
      e.ctrlKey,
      e.shiftKey,
      e.buttonDown,
      e.delta,
    );
  }
  isEventProcessorWindow(e) {
    return typeof e.process == "function";
  }
  hasMouseCursorByState(e) {
    return e != null && typeof e.getMouseCursorByState == "function";
  }
};
