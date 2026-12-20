var WiredRoomLogsMessageParser = class {
  static {
    __name(this, "WiredRoomLogsMessageParser");
  }
  _page = null;
  flush() {
    this._page = null;
    return true;
  }
  parse(wrapper) {
    this._page = new WiredLogPage(wrapper);
    return true;
  }
  get page() {
    return this._page;
  }
};
