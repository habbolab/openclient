var WindowEvent = class WindowEvent {
  static {
    __name(this, "WindowEvent");
  }
  static UNKNOWN = "";
  static WINDOW_EVENT_ACTIVATE = "WE_ACTIVATE";
  static WINDOW_EVENT_ACTIVATED = "WE_ACTIVATED";
  static WINDOW_EVENT_CANCEL = "WE_CANCEL";
  static WINDOW_EVENT_CHANGE = "WE_CHANGE";
  static WINDOW_EVENT_CHILD_ACTIVATED = "WE_CHILD_ACTIVATED";
  static WINDOW_EVENT_CHILD_ADDED = "WE_CHILD_ADDED";
  static WINDOW_EVENT_CHILD_RELOCATED = "WE_CHILD_RELOCATED";
  static WINDOW_EVENT_CHILD_REMOVED = "WE_CHILD_REMOVED";
  static WINDOW_EVENT_CHILD_RESIZED = "WE_CHILD_RESIZED";
  static WINDOW_EVENT_CHILD_VISIBILITY = "WE_CHILD_VISIBILITY";
  static WINDOW_EVENT_CLOSE = "WE_CLOSE";
  static WINDOW_EVENT_CLOSED = "WE_CLOSED";
  static WINDOW_EVENT_COLLAPSE = "WE_COLLAPSE";
  static WINDOW_EVENT_DEACTIVATE = "WE_DEACTIVATE";
  static WINDOW_EVENT_DEACTIVATED = "WE_DEACTIVATED";
  static WINDOW_EVENT_DESTROY = "WE_DESTROY";
  static WINDOW_EVENT_DESTROYED = "WE_DESTROYED";
  static WINDOW_EVENT_DISABLE = "WE_DISABLE";
  static WINDOW_EVENT_DISABLED = "WE_DISABLED";
  static WINDOW_EVENT_ENABLE = "WE_ENABLE";
  static WINDOW_EVENT_ENABLED = "WE_ENABLED";
  static WINDOW_EVENT_EXPANDED = "WE_EXPANDED";
  static WINDOW_EVENT_FOCUS = "WE_FOCUS";
  static WINDOW_EVENT_FOCUSED = "WE_FOCUSED";
  static WINDOW_EVENT_LOCK = "WE_LOCK";
  static WINDOW_EVENT_LOCKED = "WE_LOCKED";
  static WINDOW_EVENT_MAXIMIZE = "WE_MAXIMIZE";
  static WINDOW_EVENT_MAXIMIZED = "WE_MAXIMIZED";
  static WINDOW_EVENT_MINIMIZE = "WE_MINIMIZE";
  static WINDOW_EVENT_MINIMIZED = "WE_MINIMIZED";
  static WINDOW_EVENT_OK = "WE_OK";
  static WINDOW_EVENT_OPEN = "WE_OPEN";
  static WINDOW_EVENT_OPENED = "WE_OPENED";
  static WINDOW_EVENT_PARENT_ACTIVATED = "WE_PARENT_ACTIVATED";
  static WINDOW_EVENT_PARENT_ADDED = "WE_PARENT_ADDED";
  static WINDOW_EVENT_PARENT_RELOCATED = "WE_PARENT_RELOCATED";
  static WINDOW_EVENT_PARENT_REMOVED = "WE_PARENT_REMOVED";
  static WINDOW_EVENT_PARENT_RESIZED = "WE_PARENT_RESIZED";
  static WINDOW_EVENT_RELOCATE = "WE_RELOCATE";
  static WINDOW_EVENT_RELOCATED = "WE_RELOCATED";
  static WINDOW_EVENT_RESIZE = "WE_RESIZE";
  static WINDOW_EVENT_RESIZED = "WE_RESIZED";
  static WINDOW_EVENT_RESTORE = "WE_RESTORE";
  static WINDOW_EVENT_RESTORED = "WE_RESTORED";
  static WINDOW_EVENT_SCROLL = "WE_SCROLL";
  static WINDOW_EVENT_SELECT = "WE_SELECT";
  static WINDOW_EVENT_SELECTED = "WE_SELECTED";
  static WINDOW_EVENT_UNFOCUS = "WE_UNFOCUS";
  static WINDOW_EVENT_UNFOCUSED = "WE_UNFOCUSED";
  static WINDOW_EVENT_UNLOCK = "WE_UNLOCK";
  static WINDOW_EVENT_UNLOCKED = "WE_UNLOCKED";
  static WINDOW_EVENT_UNSELECT = "WE_UNSELECT";
  static WINDOW_EVENT_UNSELECTED = "WE_UNSELECTED";
  static POOL = [];
  static _allocatedCount = 0;
  static _recycledCount = 0;
  _type = WindowEvent.UNKNOWN;
  _window = null;
  _related = null;
  _isDefaultPrevented = false;
  _cancelable = false;
  _recycled = false;
  _pool = WindowEvent.POOL;
  get type() {
    return this._type;
  }
  get target() {
    return this._window;
  }
  get window() {
    return this._window;
  }
  get related() {
    return this._related;
  }
  get cancelable() {
    return this._cancelable;
  }
  static allocate(type, window, related, cancelable = false) {
    let event = WindowEvent.POOL.pop() ?? new WindowEvent();
    event._type = type;
    event._window = window;
    event._related = related;
    event._cancelable = cancelable;
    event._recycled = false;
    event._isDefaultPrevented = false;
    event._pool = WindowEvent.POOL;
    return event;
  }
  recycle() {
    if (this._recycled) throw new Error("Event already recycled!");
    this._window = null;
    this._related = null;
    this._recycled = true;
    this._isDefaultPrevented = false;
    this._pool.push(this);
  }
  clone() {
    return WindowEvent.allocate(this._type, this.window, this.related, this.cancelable);
  }
  preventDefault() {
    this.preventWindowOperation();
  }
  isDefaultPrevented() {
    return this._isDefaultPrevented;
  }
  preventWindowOperation() {
    if (!this.cancelable) throw new Error("Attempted to prevent window operation that is not cancelable!");
    this._isDefaultPrevented = true;
  }
  isWindowOperationPrevented() {
    return this._isDefaultPrevented;
  }
  stopPropagation() {
    this._isDefaultPrevented = true;
  }
  stopImmediatePropagation() {
    this._isDefaultPrevented = true;
  }
  toString() {
    return `WindowEvent { type: ${this._type} cancelable: ${this._cancelable} window: ${this._window} }`;
  }
};
