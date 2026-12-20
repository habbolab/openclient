var WindowDisposeEvent = class WindowDisposeEvent extends WindowEvent {
  static {
    __name(this, "WindowDisposeEvent");
  }
  static WINDOW_EVENT_DISPOSE = "WINDOW_DISPOSE_EVENT";
  static DISPOSE_EVENT_POOL = [];
  static allocate(...windowModel) {
    let window = windowModel[0] ?? null;
    let event = WindowDisposeEvent.DISPOSE_EVENT_POOL.pop() ?? new WindowDisposeEvent();
    event._window = window;
    event._recycled = false;
    event._pool = WindowDisposeEvent.DISPOSE_EVENT_POOL;
    return event;
  }
  constructor() {
    super();
    this._type = WindowDisposeEvent.WINDOW_EVENT_DISPOSE;
  }
  clone() {
    return WindowDisposeEvent.allocate(this.window);
  }
  toString() {
    return `WindowDisposeEvent { type: ${this._type} window: ${this._window} }`;
  }
};
