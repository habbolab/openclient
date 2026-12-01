var ScaledWindow = class ScaledWindow {
  constructor(e) {
    this._content = e;
    e.parent = null;
    e.setParamFlag(
      WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_HORIZONTAL_MASK | WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_VERTICAL_MASK,
      false,
    );
    e.position = new FlashPoint();
    e.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    this._window = new ScaledWindowRegion(e, this.onWindowEvent, (r) => this.acceptsInput(r));
    this._window.parent = null;
    this._window.clipping = false;
    this._window.mouseThreshold = 0;
    this._window.interactiveCursorDisabled = true;
    this._displayWrapper = e.context.create(
      "scaled_content",
      "",
      WindowType.WINDOW_TYPE_DISPLAY_OBJECT_WRAPPER,
      0,
      WindowParam.WINDOW_PARAM_NULL,
      e.rectangle,
      null,
      this._window,
      0,
    );
    this._displayWrapper.ignoreMouseEvents = true;
    this._displayWrapper.clipping = false;
    this._display = new FlashSprite();
    this._display.mouseEnabled = false;
    this._display.mouseChildren = false;
    let t = e.getGraphicContext(true);
    if (!(t instanceof DisplayObject)) throw new TypeError("Scaled content graphics must be a DisplayObject");
    this._display.addChild(t);
    this._displayWrapper.setDisplayObject(this._display);
    e.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onContentResized);
    e.invalidate();
  }
  static {
    __name(this, "ScaledWindow");
  }
  _window;
  _displayWrapper;
  _display;
  _scale = 1;
  _hoverTarget = null;
  _pressedTarget = null;
  _clickCandidate = null;
  _draggable = false;
  _dragging = false;
  _draggedScrollbarLift = null;
  _scrollbarDragPoint = null;
  _scrollbarDragStage = null;
  _disposed = false;
  get window() {
    return this._window;
  }
  set nativeMouseInput(e) {
    this._display.mouseChildren = e;
  }
  get scale() {
    return this._scale;
  }
  set scale(e) {
    if (this._scale !== e) {
      this._scale = e;
      this.updateSize();
    }
  }
  get dragging() {
    return this._dragging;
  }
  set draggable(e) {
    e = !!e;
    if (this._draggable !== e) {
      this._draggable = e;
      this._dragging = false;
      this.clearPressedTarget();
      this._clickCandidate = null;
      if (!this._window.disposed) {
        this._window.context.getWindowServices().getMouseDraggingService().end(this._window);
      }
    }
  }
  onContentResized = __name((...e) => {
    this.updateSize();
  }, "onContentResized");
  acceptsInput(e) {
    return (
      !this._disposed &&
      (this._draggable ||
        this._pressedTarget != null ||
        this.findTarget(new FlashPoint(e.x / this._scale, e.y / this._scale)) != null)
    );
  }
  updateSize() {
    this._display.scaleX = this._display.scaleY = this._scale;
    this._window.width = Math.ceil(this._content.width * this._scale);
    this._window.height = Math.ceil(this._content.height * this._scale);
    this._displayWrapper.width = this._window.width;
    this._displayWrapper.height = this._window.height;
  }
  onWindowEvent = __name((...e) => {
    let t = e[0];
    if (!(t instanceof WindowMouseEvent) || this._disposed) return;
    t.preventWindowOperation();
    if (t.type === WindowMouseEvent.WHEEL && t.ctrlKey) {
      this.forward(
        this._window.desktop.findChildByName("room_canvas_wrapper"),
        t.type,
        new FlashPoint(t.stageX, t.stageY),
        t,
      );
      return;
    }
    let r = new FlashPoint(t.localX / this._scale, t.localY / this._scale);
    let a = this._draggable ? null : this.findTarget(r);
    switch (
      ((t.type === WindowMouseEvent.OUT || t.type === WindowMouseEvent.UP_OUTSIDE) && (a = null),
      this.updateHover(a, r, t),
      t.type)
    ) {
      case WindowMouseEvent.DOWN:
        this._dragging = this._draggable;
        if (this._dragging) {
          this._window.context.getWindowServices().getMouseDraggingService().begin(this._window);
        }
        this._clickCandidate = null;
        this.clearPressedTarget();
        this._pressedTarget = a;
        ScaledWindow.setPressed(a, true);
        this.forward(a, t.type, r, t);
        if (a instanceof ScrollBarLiftController) {
          this.beginScrollbarDrag(a, t);
        }
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.UP_OUTSIDE: {
        this.endScrollbarDrag();
        this._dragging = false;
        this._window.context.getWindowServices().getMouseDraggingService().end(this._window);
        let s = this._pressedTarget;
        this._clickCandidate = s === a ? a : null;
        this.clearPressedTarget();
        this.forward(s, s === a ? WindowMouseEvent.UP : WindowMouseEvent.UP_OUTSIDE, r, t);
        break;
      }
      case WindowMouseEvent.CLICK: {
        let s = this._clickCandidate;
        this._clickCandidate = null;
        if (s === a) {
          this.forward(s, WindowMouseEvent.CLICK, r, t);
        }
        break;
      }
      case WindowMouseEvent.MOVE:
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL:
        this.forward(a, t.type, r, t);
        break;
    }
  }, "onWindowEvent");
  beginScrollbarDrag(e, t) {
    this.endScrollbarDrag();
    this._draggedScrollbarLift = e;
    this._scrollbarDragPoint = this._display.globalToLocal(new FlashPoint(t.stageX, t.stageY));
    this._scrollbarDragStage = this._display.stage;
    this._scrollbarDragStage.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onScrollbarDragged);
    this._scrollbarDragStage.addEventListener(FlashMouseEvent.MOUSE_UP, this.onScrollbarReleased);
  }
  onScrollbarDragged = __name((e) => {
    let t = this._scrollbarDragPoint;
    let r = this._display.globalToLocal(new FlashPoint(e.stageX, e.stageY));
    let a = Math.trunc(r.x - t.x);
    let s = Math.trunc(r.y - t.y);
    if (a !== 0 || s !== 0) {
      t.offset(a, s);
      this._draggedScrollbarLift.offset(a, s);
    }
  }, "onScrollbarDragged");
  onScrollbarReleased = __name((e) => {
    this.endScrollbarDrag();
  }, "onScrollbarReleased");
  endScrollbarDrag() {
    if (this._scrollbarDragStage !== null) {
      this._scrollbarDragStage.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.onScrollbarDragged);
      this._scrollbarDragStage.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onScrollbarReleased);
    }
    this._scrollbarDragStage = null;
    this._draggedScrollbarLift = null;
    this._scrollbarDragPoint = null;
  }
  findTarget(e) {
    let t = [];
    this._content.groupChildrenUnderPoint(e, t);
    for (let r = t.length - 1; r >= 0; r--) {
      let a = t[r];
      if (a.getParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) && !a.ignoreMouseEvents && a.isEnabled()) {
        for (; a.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) && a.parent != null;)
          a = a.parent;
        return a;
      }
    }
    return null;
  }
  updateHover(e, t, r) {
    if (this._hoverTarget !== e) {
      let s = this._hoverTarget;
      this._hoverTarget = e;
      if (s != null && !s.disposed) {
        s.setStateFlag(WindowState.WINDOW_STATE_HOVERING, false);
        ScaledWindow.setPressed(s, false);
        this.forward(s, WindowMouseEvent.OUT, t, r);
      }
      if (e != null && !e.disposed) {
        e.setStateFlag(WindowState.WINDOW_STATE_HOVERING, true);
        this.forward(e, WindowMouseEvent.OVER, t, r);
      }
    }
    ScaledWindow.setPressed(e, e != null && e === this._pressedTarget && r.buttonDown);
    let a = e != null && typeof e.getMouseCursorByState == "function" ? e : null;
    this._window.interactiveCursorDisabled = !this._draggable && (a == null || a.interactiveCursorDisabled);
    this._window.setStateFlag(
      WindowState.WINDOW_STATE_HOVERING,
      e != null || (this._draggable && r.type !== WindowMouseEvent.OUT && r.type !== WindowMouseEvent.UP_OUTSIDE),
    );
  }
  forward(e, t, r, a) {
    if (e == null || e.disposed) return;
    let s = new FlashPoint();
    e.getGlobalPosition(s);
    let o = WindowMouseEvent.allocate(
      t,
      e,
      null,
      r.x - s.x,
      r.y - s.y,
      a.stageX,
      a.stageY,
      a.altKey,
      a.ctrlKey,
      a.shiftKey,
      a.buttonDown,
      a.delta,
    );
    e.addEventListener(t, ScaledWindow.preventNativeOperation, -2147483648);
    try {
      if (!(e instanceof WindowController)) throw new TypeError("Scaled input target must be a WindowController");
      e.update(e, o);
    } finally {
      e.removeEventListener(t, ScaledWindow.preventNativeOperation);
      o.recycle();
    }
  }
  static preventNativeOperation = __name((...e) => {
    e[0].preventWindowOperation();
  }, "preventNativeOperation");
  static setPressed(e, t) {
    if (e != null && !e.disposed) {
      e.setStateFlag(WindowState.WINDOW_STATE_PRESSED, t);
    }
  }
  clearPressedTarget() {
    ScaledWindow.setPressed(this._pressedTarget, false);
    this._pressedTarget = null;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.endScrollbarDrag();
      if (!this._window.disposed) {
        this._window.context.getWindowServices().getMouseDraggingService().end(this._window);
      }
      this._content.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onContentResized);
      this._content.dispose();
      this._window.dispose();
      this._content = this._window = this._displayWrapper = this._display = null;
      this._hoverTarget = this._pressedTarget = this._clickCandidate = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
