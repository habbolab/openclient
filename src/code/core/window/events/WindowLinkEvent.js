var WindowLinkEvent = class WindowLinkEvent extends WindowEvent {
  static {
    __name(this, "WindowLinkEvent");
  }
  static WINDOW_EVENT_LINK = "WE_LINK";
  static LINK_EVENT_POOL = [];
  _link = "";
  constructor() {
    super();
    this._type = WindowLinkEvent.WINDOW_EVENT_LINK;
  }
  get link() {
    return this._link;
  }
  static allocate(e, t, r) {
    let a = WindowLinkEvent.LINK_EVENT_POOL.pop() ?? new WindowLinkEvent();
    a._link = e;
    a._window = t;
    a._related = r;
    a._recycled = false;
    a._pool = WindowLinkEvent.LINK_EVENT_POOL;
    return a;
  }
  clone() {
    return WindowLinkEvent.allocate(this._link, this.window, this.related);
  }
  toString() {
    return `WindowLinkEvent { type: ${this.type} link: ${this.link} cancelable: ${this.cancelable} window: ${this.window} }`;
  }
};
