var MouseEventQueue = class extends GenericEventQueue {
  static {
    __name(this, "MouseEventQueue");
  }
  _mousePosition;
  constructor(eventDispatcher) {
    super(eventDispatcher);
    this._mousePosition = new FlashPoint();
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.CLICK, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.RIGHT_CLICK, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.DOUBLE_CLICK, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.MOUSE_DOWN, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.MOUSE_MOVE, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.MOUSE_UP, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.MOUSE_WHEEL, this.mouseEventListener, false);
    this._eventDispatcher?.addEventListener?.(FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL, this.mouseEventListener, false);
  }
  get mousePosition() {
    return this._mousePosition;
  }
  dispose() {
    if (!this._disposed) {
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.CLICK, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.RIGHT_CLICK, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.DOUBLE_CLICK, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.MOUSE_DOWN, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.MOUSE_MOVE, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.MOUSE_UP, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(FlashMouseEvent.MOUSE_WHEEL, this.mouseEventListener, false);
      this._eventDispatcher?.removeEventListener?.(
        FlashMouseEvent.MOUSE_WHEEL_HORIZONTAL,
        this.mouseEventListener,
        false,
      );
      super.dispose();
    }
  }
  mouseEventListener = __name((...args) => {
    let mouseEvent = args[0];
    if (mouseEvent != null) {
      this._mousePosition.x = mouseEvent.stageX;
      this._mousePosition.y = mouseEvent.stageY;
      if (mouseEvent.type === FlashMouseEvent.MOUSE_MOVE && this._eventArray.length > 0) {
        let lastEvent = this._eventArray[this._eventArray.length - 1];
        if (lastEvent != null && lastEvent.type === FlashMouseEvent.MOUSE_MOVE) {
          this._eventArray[this._eventArray.length - 1] = mouseEvent;
          return;
        }
      }
      if (mouseEvent.type === FlashMouseEvent.DOUBLE_CLICK && this._eventArray.length > 0) {
        let lastEvent = this._eventArray[this._eventArray.length - 1];
        if (isDoubleClickOfPreviousClick(lastEvent, mouseEvent)) {
          this._eventArray.pop();
        }
      }
      this._eventArray.push(mouseEvent);
    }
  }, "mouseEventListener");
};
