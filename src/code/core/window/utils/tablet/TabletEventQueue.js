var TabletEventQueue = class extends GenericEventQueue {
  static {
    __name(this, "TabletEventQueue");
  }
  _touchPosition;
  constructor(eventDispatcher) {
    super(eventDispatcher);
    this._touchPosition = new FlashPoint();
    this._eventDispatcher?.addEventListener?.(TransformGestureEvent.GESTURE_PAN, this.onGestureEvent, false);
    this._eventDispatcher?.addEventListener?.(TransformGestureEvent.GESTURE_ROTATE, this.onGestureEvent, false);
    this._eventDispatcher?.addEventListener?.(TransformGestureEvent.GESTURE_SWIPE, this.onGestureEvent, false);
    this._eventDispatcher?.addEventListener?.(TransformGestureEvent.GESTURE_ZOOM, this.onGestureEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_BEGIN, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_END, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_MOVE, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_OUT, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_OVER, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_ROLL_OUT, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_ROLL_OVER, this.onTouchEvent, false);
    this._eventDispatcher?.addEventListener?.(FlashTouchEvent.TOUCH_TAP, this.onTouchEvent, false);
  }
  get touchPosition() {
    return this._touchPosition;
  }
  dispose() {
    if (!this._disposed) {
      this._eventDispatcher?.removeEventListener?.(TransformGestureEvent.GESTURE_PAN, this.onGestureEvent, false);
      this._eventDispatcher?.removeEventListener?.(TransformGestureEvent.GESTURE_ROTATE, this.onGestureEvent, false);
      this._eventDispatcher?.removeEventListener?.(TransformGestureEvent.GESTURE_SWIPE, this.onGestureEvent, false);
      this._eventDispatcher?.removeEventListener?.(TransformGestureEvent.GESTURE_ZOOM, this.onGestureEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_BEGIN, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_END, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_MOVE, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_OUT, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_OVER, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_ROLL_OUT, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_ROLL_OVER, this.onTouchEvent, false);
      this._eventDispatcher?.removeEventListener?.(FlashTouchEvent.TOUCH_TAP, this.onTouchEvent, false);
      super.dispose();
    }
  }
  onGestureEvent = __name((...args) => {
    let event = args[0];
    if (event != null) {
      this._touchPosition.x = event.stageX;
      this._touchPosition.y = event.stageY;
      this._eventArray.push(event);
    }
  }, "onGestureEvent");
  onTouchEvent = __name((...args) => {
    let event = args[0];
    if (event != null) {
      this._touchPosition.x = event.stageX;
      this._touchPosition.y = event.stageY;
      this._eventArray.push(event);
    }
  }, "onTouchEvent");
};
