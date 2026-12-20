var FlashEvent = class FlashEvent {
  constructor(type = "", bubbles = false, cancelable = false) {
    this.type = type;
    this.bubbles = bubbles;
    this.cancelable = cancelable;
  }
  static {
    __name(this, "Event");
  }
  static ACTIVATE = "activate";
  static ADDED = "added";
  static ADDED_TO_STAGE = "addedToStage";
  static COMPLETE = "complete";
  static CONNECT = "connect";
  static CLOSE = "close";
  static CHANGE = "change";
  static CANCEL = "cancel";
  static OPEN = "open";
  static ENTER_FRAME = "enterFrame";
  static EXIT_FRAME = "exitFrame";
  static FRAME_RATE_CHANGE = "frameRateChange";
  static MOUSE_LEAVE = "mouseLeave";
  static REMOVED_FROM_STAGE = "removedFromStage";
  static _r33e248aabec696 = "render";
  static RESIZE = "resize";
  static SCROLL = "scroll";
  target = null;
  currentTarget = null;
  _defaultPrevented = false;
  _isPropagationStopped = false;
  _isImmediatePropagationStopped = false;
  preventDefault() {
    if (this.cancelable) {
      this._defaultPrevented = true;
    }
  }
  isDefaultPrevented() {
    return this._defaultPrevented;
  }
  stopPropagation() {
    this._isPropagationStopped = true;
  }
  stopImmediatePropagation() {
    this._isImmediatePropagationStopped = true;
    this._isPropagationStopped = true;
  }
  get isPropagationStopped() {
    return this._isPropagationStopped;
  }
  get isImmediatePropagationStopped() {
    return this._isImmediatePropagationStopped;
  }
  clone() {
    return new FlashEvent(this.type, this.bubbles, this.cancelable);
  }
};
