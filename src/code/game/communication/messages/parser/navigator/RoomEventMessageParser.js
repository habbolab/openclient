var RoomEventMessageParser = class {
  static {
    __name(this, "RoomEventMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new RoomEventData(wrapper);
    return true;
  }
  get data() {
    return this._data;
  }
};
