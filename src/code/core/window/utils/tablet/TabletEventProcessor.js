var TabletEventProcessor = class extends MouseEventProcessor {
  static {
    __name(this, "TabletEventProcessor");
  }
  _lastTouchEventType = "";
  process(e, t) {
    if (t.length === 0) return;
    this._desktopWindow = e.desktop;
    this._entityUnderCursor = e.entityUnderCursor;
    this._lastClickTarget = e.lastClickTarget;
    this._renderer = e.renderer;
    this._eventTrackers = e.eventTrackers;
    t.begin();
    let r;
    let a = null;
    for (this._lastEventPosition.x = -1, this._lastEventPosition.y = -1; (r = t.next()), r != null;) {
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
      let s = a?.length ?? 0;
      if (s === 0)
        if (
          r.type === FlashTouchEvent.TOUCH_MOVE &&
          this._entityUnderCursor &&
          this._desktopWindow &&
          this._entityUnderCursor !== this._desktopWindow &&
          !this._entityUnderCursor.disposed
        ) {
          this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
          let o = this.allocateWindowTouchEvent(
            WindowTouchEvent.WINDOW_EVENT_TOUCH_OUT,
            this._entityUnderCursor,
            null,
            r.stageX - MouseEventProcessor.GLOBAL_POINT.x,
            r.stageY - MouseEventProcessor.GLOBAL_POINT.y,
            r.sizeX,
            r.sizeY,
            r.stageX,
            r.stageY,
            r.pressure,
            r.altKey,
            r.ctrlKey,
            r.shiftKey,
          );
          this._entityUnderCursor.update(this._entityUnderCursor, o);
          this._entityUnderCursor = this._desktopWindow;
          o.recycle();
        } else if (r.type === FlashTouchEvent.TOUCH_BEGIN) {
          this._desktopWindow?.getActiveWindow()?.deactivate();
        }
      for (; --s > -1;) {
        let o = this.passTouchEvent(a[s], r);
        if (!(o == null || !o.visible)) {
          if (r.type === FlashTouchEvent.TOUCH_MOVE) {
            this.updateTouchOverTarget(o, r);
          }
          false;
          if (o !== this._desktopWindow) {
            r.stopPropagation();
            t.remove();
          }
          break;
        }
      }
    }
    t.end();
    e.desktop = this._desktopWindow;
    e.entityUnderCursor = this._entityUnderCursor;
    e.lastClickTarget = this._lastClickTarget;
    e.renderer = this._renderer;
    e.eventTrackers = this._eventTrackers;
  }
  updateTouchOverTarget(e, t) {
    if (e !== this._entityUnderCursor) {
      if (this._entityUnderCursor && !this._entityUnderCursor.disposed) {
        this._entityUnderCursor.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let r = this.allocateWindowTouchEvent(
          WindowTouchEvent.WINDOW_EVENT_TOUCH_OUT,
          this._entityUnderCursor,
          e,
          t.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          t.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          t.sizeX,
          t.sizeY,
          t.stageX,
          t.stageY,
          t.pressure,
          t.altKey,
          t.ctrlKey,
          t.shiftKey,
        );
        this._entityUnderCursor.update(this._entityUnderCursor, r);
        r.recycle();
      }
      if (!e.disposed) {
        e.getGlobalPosition(MouseEventProcessor.GLOBAL_POINT);
        let r = this.allocateWindowTouchEvent(
          WindowTouchEvent.WINDOW_EVENT_TOUCH_OVER,
          e,
          null,
          t.stageX - MouseEventProcessor.GLOBAL_POINT.x,
          t.stageY - MouseEventProcessor.GLOBAL_POINT.y,
          t.sizeX,
          t.sizeY,
          t.stageX,
          t.stageY,
          t.pressure,
          t.altKey,
          t.ctrlKey,
          t.shiftKey,
        );
        e.update(e, r);
        r.recycle();
        this._entityUnderCursor = e;
      }
    }
  }
  passTouchEvent(e, t) {
    if (e.disposed || e.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return null;
    let r = new FlashPoint(t.stageX, t.stageY);
    e.convertPointFromGlobalToLocalSpace(r);
    if (e.ignoreMouseEvents) return null;
    let a = this._renderer.getDrawBufferForRenderable(e);
    if (!e.validateLocalPointIntersection(r, a)) return null;
    if (e.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) && e.parent != null)
      return this.passTouchEvent(e.parent, t);
    if (t.type === FlashTouchEvent.TOUCH_TAP) {
      if (this._lastClickTarget !== e) return null;
      this._lastClickTarget = null;
    }
    let s = new FlashPoint(t.stageX, t.stageY);
    e.convertPointFromGlobalToLocalSpace(s);
    let o = false;
    let d;
    if (this.isTouchAwareWindow(e)) {
      let f = this.convertToWindowTouchEventType(t.type);
      this._lastTouchEventType = f;
      d = this.allocateWindowTouchEvent(
        f,
        e,
        null,
        s.x,
        s.y,
        t.sizeX,
        t.sizeY,
        t.stageX,
        t.stageY,
        t.pressure,
        t.altKey,
        t.ctrlKey,
        t.shiftKey,
      );
    } else {
      let f = this.convertToWindowMouseEventType(t.type);
      o = f === WindowMouseEvent.MOVE || f === WindowMouseEvent.DOWN || f === WindowMouseEvent.UP;
      d = WindowMouseEvent.allocate(f, e, null, s.x, s.y, t.stageX, t.stageY, t.altKey, t.ctrlKey, t.shiftKey, true, 0);
    }
    if (o) {
      let f = e.parent;
      for (o = false; f;) {
        if (this.isTouchAwareWindow(f)) {
          o = true;
          break;
        }
        f = f.parent;
      }
    }
    let c = e;
    if ((!e.update(e, d) || o) && e.parent) {
      c = this.passTouchEvent(e.parent, t);
    }
    d.recycle();
    if (t.type === FlashTouchEvent.TOUCH_BEGIN) {
      this._lastClickTarget = e;
    }
    return c;
  }
  convertToWindowTouchEventType(e) {
    switch (e) {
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
  convertToWindowMouseEventType(e) {
    switch (e) {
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
  isTouchAwareWindow(e) {
    return e != null;
  }
  allocateWindowTouchEvent(e, t, r, a, s, o, d, c, f, l, b, _, u) {
    let p = WindowEvent.allocate(e, t, r);
    p.localX = a;
    p.localY = s;
    p.sizeX = o;
    p.sizeY = d;
    p.stageX = c;
    p.stageY = f;
    p.pressure = l;
    p.altKey = b;
    p.ctrlKey = _;
    p.shiftKey = u;
    return p;
  }
  isEventProcessorWindow(e) {
    return typeof e.process == "function";
  }
};
