var RoomVisitsMessageParser = class {
  static {
    __name(this, "RoomVisitsMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new RoomVisitsData(wrapper);
    return true;
  }
};
