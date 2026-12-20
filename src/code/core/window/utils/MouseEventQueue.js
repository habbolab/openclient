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
  mouseEventListener = __name((...e) => {
    let t = e[0];
    if (t != null) {
      this._mousePosition.x = t.stageX;
      this._mousePosition.y = t.stageY;
      if (t.type === FlashMouseEvent.MOUSE_MOVE && this._eventArray.length > 0) {
        let r = this._eventArray[this._eventArray.length - 1];
        if (r != null && r.type === FlashMouseEvent.MOUSE_MOVE) {
          this._eventArray[this._eventArray.length - 1] = t;
          return;
        }
      }
      if (t.type === FlashMouseEvent.DOUBLE_CLICK && this._eventArray.length > 0) {
        let r = this._eventArray[this._eventArray.length - 1];
        if (isDoubleClickOfPreviousClick(r, t)) {
          this._eventArray.pop();
        }
      }
      this._eventArray.push(t);
    }
  }, "mouseEventListener");
};
