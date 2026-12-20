var WindowDisposeEvent = class WindowDisposeEvent extends WindowEvent {
  static {
    __name(this, "WindowDisposeEvent");
  }
  static WINDOW_EVENT_DISPOSE = "WINDOW_DISPOSE_EVENT";
  static DISPOSE_EVENT_POOL = [];
  static allocate(...windowModel) {
    let t = windowModel[0] ?? null;
    let r = WindowDisposeEvent.DISPOSE_EVENT_POOL.pop() ?? new WindowDisposeEvent();
    r._window = t;
    r._recycled = false;
    r._pool = WindowDisposeEvent.DISPOSE_EVENT_POOL;
    return r;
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
