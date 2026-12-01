var RoomEventMessageParser = class {
  static {
    __name(this, "RoomEventMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(e) {
    this._data = new RoomEventData(e);
    return true;
  }
  get data() {
    return this._data;
  }
};
