var WindowKeyboardEvent = class WindowKeyboardEvent extends WindowEvent {
  static {
    __name(this, "WindowKeyboardEvent");
  }
  static WINDOW_EVENT_KEY_DOWN = "WKE_KEY_DOWN";
  static WINDOW_EVENT_KEY_UP = "WKE_KEY_UP";
  static KEYBOARD_EVENT_POOL = [];
  _event = null;
  static allocate(type, event, windowOrRelated, relatedOrCancelable = null, cancelableArg = false) {
    let flashEvent;
    let window;
    let related;
    let cancelable;
    if (event instanceof FlashEvent) {
      flashEvent = event;
      window = windowOrRelated;
      related = relatedOrCancelable;
      cancelable = cancelableArg;
    } else {
      flashEvent = new FlashKeyboardEvent();
      window = event;
      related = windowOrRelated;
      cancelable = typeof relatedOrCancelable == "boolean" ? relatedOrCancelable : false;
    }
    let windowEvent = WindowKeyboardEvent.KEYBOARD_EVENT_POOL.pop() ?? new WindowKeyboardEvent();
    windowEvent._type = type;
    windowEvent._event = flashEvent;
    windowEvent._window = window;
    windowEvent._related = related;
    windowEvent._recycled = false;
    windowEvent._cancelable = cancelable;
    windowEvent._isDefaultPrevented = false;
    windowEvent._pool = WindowKeyboardEvent.KEYBOARD_EVENT_POOL;
    return windowEvent;
  }
  get charCode() {
    return this._event?.charCode ?? 0;
  }
  get keyCode() {
    return this._event?.keyCode ?? 0;
  }
  get keyLocation() {
    return this._event?.keyLocation ?? 0;
  }
  get altKey() {
    return this._event?.altKey ?? false;
  }
  get shiftKey() {
    return this._event?.shiftKey ?? false;
  }
  get ctrlKey() {
    return this._event?.ctrlKey ?? false;
  }
  clone() {
    return WindowKeyboardEvent.allocate(
      this._type,
      this._event ?? new FlashKeyboardEvent(),
      this.window,
      this.related,
      this.cancelable,
    );
  }
  toString() {
    return `WindowKeyboardEvent { type: ${this._type} cancelable: ${this._cancelable} window: ${this._window} charCode: ${this.charCode} }`;
  }
};
