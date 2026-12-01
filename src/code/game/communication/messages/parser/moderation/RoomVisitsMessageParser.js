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
  parse(e) {
    this._data = new RoomVisitsData(e);
    return true;
  }
};
