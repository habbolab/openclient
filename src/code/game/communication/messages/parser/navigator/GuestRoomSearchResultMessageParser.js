var GuestRoomSearchResultMessageParser = class {
  static {
    __name(this, "GuestRoomSearchResultMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(e) {
    this._data = new GuestRoomSearchResultData(e);
    return true;
  }
  get data() {
    return this._data;
  }
};
