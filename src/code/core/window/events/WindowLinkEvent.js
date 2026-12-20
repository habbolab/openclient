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
  static allocate(link, window, related) {
    let windowEvent = WindowLinkEvent.LINK_EVENT_POOL.pop() ?? new WindowLinkEvent();
    windowEvent._link = link;
    windowEvent._window = window;
    windowEvent._related = related;
    windowEvent._recycled = false;
    windowEvent._pool = WindowLinkEvent.LINK_EVENT_POOL;
    return windowEvent;
  }
  clone() {
    return WindowLinkEvent.allocate(this._link, this.window, this.related);
  }
  toString() {
    return `WindowLinkEvent { type: ${this.type} link: ${this.link} cancelable: ${this.cancelable} window: ${this.window} }`;
  }
};
