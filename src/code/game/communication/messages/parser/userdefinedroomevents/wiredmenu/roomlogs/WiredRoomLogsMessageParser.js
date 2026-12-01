var WiredRoomLogsMessageParser = class {
  static {
    __name(this, "WiredRoomLogsMessageParser");
  }
  _page = null;
  flush() {
    this._page = null;
    return true;
  }
  parse(e) {
    this._page = new WiredLogPage(e);
    return true;
  }
  get page() {
    return this._page;
  }
};
