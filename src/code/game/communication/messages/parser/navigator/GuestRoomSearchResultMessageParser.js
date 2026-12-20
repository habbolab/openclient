var GuestRoomSearchResultMessageParser = class {
  static {
    __name(this, "GuestRoomSearchResultMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new GuestRoomSearchResultData(wrapper);
    return true;
  }
  get data() {
    return this._data;
  }
};
