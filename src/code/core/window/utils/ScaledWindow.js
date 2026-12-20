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
    this._window = new ScaledWindowRegion(content, this.onWindowEvent, (localPoint) => this.acceptsInput(localPoint));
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
  set nativeMouseInput(enabled) {
    this._display.mouseChildren = enabled;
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
  onContentResized = __name((...args) => {
    this.updateSize();
  }, "onContentResized");
  acceptsInput(point) {
    return (
      !this._disposed &&
      (this._draggable ||
        this._pressedTarget != null ||
        this.findTarget(new FlashPoint(point.x / this._scale, point.y / this._scale)) != null)
    );
  }
  updateSize() {
    this._display.scaleX = this._display.scaleY = this._scale;
    this._window.width = Math.ceil(this._content.width * this._scale);
    this._window.height = Math.ceil(this._content.height * this._scale);
    this._displayWrapper.width = this._window.width;
    this._displayWrapper.height = this._window.height;
  }
  onWindowEvent = __name((...args) => {
    let mouseEvent = args[0];
    if (!(mouseEvent instanceof WindowMouseEvent) || this._disposed) return;
    mouseEvent.preventWindowOperation();
    if (mouseEvent.type === WindowMouseEvent.WHEEL && mouseEvent.ctrlKey) {
      this.forward(
        this._window.desktop.findChildByName("room_canvas_wrapper"),
        mouseEvent.type,
        new FlashPoint(mouseEvent.stageX, mouseEvent.stageY),
        mouseEvent,
      );
      return;
    }
    let flashPoint = new FlashPoint(mouseEvent.localX / this._scale, mouseEvent.localY / this._scale);
    let target = this._draggable ? null : this.findTarget(flashPoint);
    switch (
      ((mouseEvent.type === WindowMouseEvent.OUT || mouseEvent.type === WindowMouseEvent.UP_OUTSIDE) && (target = null),
      this.updateHover(target, flashPoint, mouseEvent),
      mouseEvent.type)
    ) {
      case WindowMouseEvent.DOWN:
        this._dragging = this._draggable;
        if (this._dragging) {
          this._window.context.getWindowServices().getMouseDraggingService().begin(this._window);
        }
        this._clickCandidate = null;
        this.clearPressedTarget();
        this._pressedTarget = target;
        ScaledWindow.setPressed(target, true);
        this.forward(target, mouseEvent.type, flashPoint, mouseEvent);
        if (target instanceof ScrollBarLiftController) {
          this.beginScrollbarDrag(target, mouseEvent);
        }
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.UP_OUTSIDE: {
        this.endScrollbarDrag();
        this._dragging = false;
        this._window.context.getWindowServices().getMouseDraggingService().end(this._window);
        let pressedTarget = this._pressedTarget;
        this._clickCandidate = pressedTarget === target ? target : null;
        this.clearPressedTarget();
        this.forward(
          pressedTarget,
          pressedTarget === target ? WindowMouseEvent.UP : WindowMouseEvent.UP_OUTSIDE,
          flashPoint,
          mouseEvent,
        );
        break;
      }
      case WindowMouseEvent.CLICK: {
        let clickCandidate = this._clickCandidate;
        this._clickCandidate = null;
        if (clickCandidate === target) {
          this.forward(clickCandidate, WindowMouseEvent.CLICK, flashPoint, mouseEvent);
        }
        break;
      }
      case WindowMouseEvent.MOVE:
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL:
        this.forward(target, mouseEvent.type, flashPoint, mouseEvent);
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
  onScrollbarDragged = __name((mouseEvent) => {
    let scrollbarDragPoint = this._scrollbarDragPoint;
    let localPoint = this._display.globalToLocal(new FlashPoint(mouseEvent.stageX, mouseEvent.stageY));
    let deltaX = Math.trunc(localPoint.x - scrollbarDragPoint.x);
    let deltaY = Math.trunc(localPoint.y - scrollbarDragPoint.y);
    if (deltaX !== 0 || deltaY !== 0) {
      scrollbarDragPoint.offset(deltaX, deltaY);
      this._draggedScrollbarLift.offset(deltaX, deltaY);
    }
  }, "onScrollbarDragged");
  onScrollbarReleased = __name((mouseEvent) => {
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
  findTarget(point) {
    let windows = [];
    this._content.groupChildrenUnderPoint(point, windows);
    for (let i = windows.length - 1; i >= 0; i--) {
      let candidate = windows[i];
      if (
        candidate.getParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) &&
        !candidate.ignoreMouseEvents &&
        candidate.isEnabled()
      ) {
        for (
          ;
          candidate.testParamFlag(WindowParam.WINDOW_PARAM_ROUTE_INPUT_EVENTS_TO_PARENT) && candidate.parent != null;
        )
          candidate = candidate.parent;
        return candidate;
      }
    }
    return null;
  }
  updateHover(hoverTarget, localPoint, windowMouseEvent) {
    if (this._hoverTarget !== hoverTarget) {
      let previousHoverTarget = this._hoverTarget;
      this._hoverTarget = hoverTarget;
      if (previousHoverTarget != null && !previousHoverTarget.disposed) {
        previousHoverTarget.setStateFlag(WindowState.WINDOW_STATE_HOVERING, false);
        ScaledWindow.setPressed(previousHoverTarget, false);
        this.forward(previousHoverTarget, WindowMouseEvent.OUT, localPoint, windowMouseEvent);
      }
      if (hoverTarget != null && !hoverTarget.disposed) {
        hoverTarget.setStateFlag(WindowState.WINDOW_STATE_HOVERING, true);
        this.forward(hoverTarget, WindowMouseEvent.OVER, localPoint, windowMouseEvent);
      }
    }
    ScaledWindow.setPressed(
      hoverTarget,
      hoverTarget != null && hoverTarget === this._pressedTarget && windowMouseEvent.buttonDown,
    );
    let cursorTarget =
      hoverTarget != null && typeof hoverTarget.getMouseCursorByState == "function" ? hoverTarget : null;
    this._window.interactiveCursorDisabled =
      !this._draggable && (cursorTarget == null || cursorTarget.interactiveCursorDisabled);
    this._window.setStateFlag(
      WindowState.WINDOW_STATE_HOVERING,
      hoverTarget != null ||
        (this._draggable &&
          windowMouseEvent.type !== WindowMouseEvent.OUT &&
          windowMouseEvent.type !== WindowMouseEvent.UP_OUTSIDE),
    );
  }
  forward(windowModel, eventType, localPoint, windowMouseEvent) {
    if (windowModel == null || windowModel.disposed) return;
    let flashPoint = new FlashPoint();
    windowModel.getGlobalPosition(flashPoint);
    let event = WindowMouseEvent.allocate(
      eventType,
      windowModel,
      null,
      localPoint.x - flashPoint.x,
      localPoint.y - flashPoint.y,
      windowMouseEvent.stageX,
      windowMouseEvent.stageY,
      windowMouseEvent.altKey,
      windowMouseEvent.ctrlKey,
      windowMouseEvent.shiftKey,
      windowMouseEvent.buttonDown,
      windowMouseEvent.delta,
    );
    windowModel.addEventListener(eventType, ScaledWindow.preventNativeOperation, -2147483648);
    try {
      if (!(windowModel instanceof WindowController))
        throw new TypeError("Scaled input target must be a WindowController");
      windowModel.update(windowModel, event);
    } finally {
      windowModel.removeEventListener(eventType, ScaledWindow.preventNativeOperation);
      event.recycle();
    }
  }
  static preventNativeOperation = __name((...args) => {
    args[0].preventWindowOperation();
  }, "preventNativeOperation");
  static setPressed(windowModel, pressed) {
    if (windowModel != null && !windowModel.disposed) {
      windowModel.setStateFlag(WindowState.WINDOW_STATE_PRESSED, pressed);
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
