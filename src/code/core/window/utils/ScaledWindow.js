var ScaledWindow = class ScaledWindow {
  constructor(content) {
    this._content = content;
    content.parent = null;
    content.setParamFlag(
      WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_HORIZONTAL_MASK | WindowParam.WINDOW_PARAM_ON_RESIZE_ALIGN_VERTICAL_MASK,
      false,
    );
    content.position = new FlashPoint();
    content.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    this._window = new ScaledWindowRegion(content, this.onWindowEvent, (r) => this.acceptsInput(r));
    this._window.parent = null;
    this._window.clipping = false;
    this._window.mouseThreshold = 0;
    this._window.interactiveCursorDisabled = true;
    this._displayWrapper = content.context.create(
      "scaled_content",
      "",
      WindowType.WINDOW_TYPE_DISPLAY_OBJECT_WRAPPER,
      0,
      WindowParam.WINDOW_PARAM_NULL,
      content.rectangle,
      null,
      this._window,
      0,
    );
    this._displayWrapper.ignoreMouseEvents = true;
    this._displayWrapper.clipping = false;
    this._display = new FlashSprite();
    this._display.mouseEnabled = false;
    this._display.mouseChildren = false;
    let graphicContext = content.getGraphicContext(true);
    if (!(graphicContext instanceof DisplayObject))
      throw new TypeError("Scaled content graphics must be a DisplayObject");
    this._display.addChild(graphicContext);
    this._displayWrapper.setDisplayObject(this._display);
    content.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onContentResized);
    content.invalidate();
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
  set scale(scale) {
    if (this._scale !== scale) {
      this._scale = scale;
      this.updateSize();
    }
  }
  get dragging() {
    return this._dragging;
  }
  set draggable(draggable) {
    draggable = !!draggable;
    if (this._draggable !== draggable) {
      this._draggable = draggable;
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
    let flashPoint = new FlashPoint(t.localX / this._scale, t.localY / this._scale);
    let a = this._draggable ? null : this.findTarget(flashPoint);
    switch (
      ((t.type === WindowMouseEvent.OUT || t.type === WindowMouseEvent.UP_OUTSIDE) && (a = null),
      this.updateHover(a, flashPoint, t),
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
        this.forward(a, t.type, flashPoint, t);
        if (a instanceof ScrollBarLiftController) {
          this.beginScrollbarDrag(a, t);
        }
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.UP_OUTSIDE: {
        this.endScrollbarDrag();
        this._dragging = false;
        this._window.context.getWindowServices().getMouseDraggingService().end(this._window);
        let pressedTarget = this._pressedTarget;
        this._clickCandidate = pressedTarget === a ? a : null;
        this.clearPressedTarget();
        this.forward(
          pressedTarget,
          pressedTarget === a ? WindowMouseEvent.UP : WindowMouseEvent.UP_OUTSIDE,
          flashPoint,
          t,
        );
        break;
      }
      case WindowMouseEvent.CLICK: {
        let clickCandidate = this._clickCandidate;
        this._clickCandidate = null;
        if (clickCandidate === a) {
          this.forward(clickCandidate, WindowMouseEvent.CLICK, flashPoint, t);
        }
        break;
      }
      case WindowMouseEvent.MOVE:
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL:
        this.forward(a, t.type, flashPoint, t);
        break;
    }
  }, "onWindowEvent");
  beginScrollbarDrag(draggedScrollbarLift, windowMouseEvent) {
    this.endScrollbarDrag();
    this._draggedScrollbarLift = draggedScrollbarLift;
    this._scrollbarDragPoint = this._display.globalToLocal(
      new FlashPoint(windowMouseEvent.stageX, windowMouseEvent.stageY),
    );
    this._scrollbarDragStage = this._display.stage;
    this._scrollbarDragStage.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onScrollbarDragged);
    this._scrollbarDragStage.addEventListener(FlashMouseEvent.MOUSE_UP, this.onScrollbarReleased);
  }
  onScrollbarDragged = __name((e) => {
    let scrollbarDragPoint = this._scrollbarDragPoint;
    let r = this._display.globalToLocal(new FlashPoint(e.stageX, e.stageY));
    let a = Math.trunc(r.x - scrollbarDragPoint.x);
    let s = Math.trunc(r.y - scrollbarDragPoint.y);
    if (a !== 0 || s !== 0) {
      scrollbarDragPoint.offset(a, s);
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
    for (let i = t.length - 1; i >= 0; i--) {
      let a = t[i];
      if (a.getParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) && !a.ignoreMouseEvents && a.isEnabled()) {
        for (; a.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) && a.parent != null;)
          a = a.parent;
        return a;
      }
    }
    return null;
  }
  updateHover(hoverTarget, t, windowMouseEvent) {
    if (this._hoverTarget !== hoverTarget) {
      let hoverTarget2 = this._hoverTarget;
      this._hoverTarget = hoverTarget;
      if (hoverTarget2 != null && !hoverTarget2.disposed) {
        hoverTarget2.setStateFlag(WindowState.WINDOW_STATE_HOVERING, false);
        ScaledWindow.setPressed(hoverTarget2, false);
        this.forward(hoverTarget2, WindowMouseEvent.OUT, t, windowMouseEvent);
      }
      if (hoverTarget != null && !hoverTarget.disposed) {
        hoverTarget.setStateFlag(WindowState.WINDOW_STATE_HOVERING, true);
        this.forward(hoverTarget, WindowMouseEvent.OVER, t, windowMouseEvent);
      }
    }
    ScaledWindow.setPressed(
      hoverTarget,
      hoverTarget != null && hoverTarget === this._pressedTarget && windowMouseEvent.buttonDown,
    );
    let a = hoverTarget != null && typeof hoverTarget.getMouseCursorByState == "function" ? hoverTarget : null;
    this._window.interactiveCursorDisabled = !this._draggable && (a == null || a.interactiveCursorDisabled);
    this._window.setStateFlag(
      WindowState.WINDOW_STATE_HOVERING,
      hoverTarget != null ||
        (this._draggable &&
          windowMouseEvent.type !== WindowMouseEvent.OUT &&
          windowMouseEvent.type !== WindowMouseEvent.UP_OUTSIDE),
    );
  }
  forward(windowModel, t, r, windowMouseEvent) {
    if (windowModel == null || windowModel.disposed) return;
    let flashPoint = new FlashPoint();
    windowModel.getGlobalPosition(flashPoint);
    let o = WindowMouseEvent.allocate(
      t,
      windowModel,
      null,
      r.x - flashPoint.x,
      r.y - flashPoint.y,
      windowMouseEvent.stageX,
      windowMouseEvent.stageY,
      windowMouseEvent.altKey,
      windowMouseEvent.ctrlKey,
      windowMouseEvent.shiftKey,
      windowMouseEvent.buttonDown,
      windowMouseEvent.delta,
    );
    windowModel.addEventListener(t, ScaledWindow.preventNativeOperation, -2147483648);
    try {
      if (!(windowModel instanceof WindowController))
        throw new TypeError("Scaled input target must be a WindowController");
      windowModel.update(windowModel, o);
    } finally {
      windowModel.removeEventListener(t, ScaledWindow.preventNativeOperation);
      o.recycle();
    }
  }
  static preventNativeOperation = __name((...e) => {
    e[0].preventWindowOperation();
  }, "preventNativeOperation");
  static setPressed(windowModel, t) {
    if (windowModel != null && !windowModel.disposed) {
      windowModel.setStateFlag(WindowState.WINDOW_STATE_PRESSED, t);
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
