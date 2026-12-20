var RoomChatlogMessageParser = class {
  static {
    __name(this, "RoomChatlogMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new ChatRecordData(wrapper);
    return true;
  }
};
