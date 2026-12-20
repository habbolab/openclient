var SelectInitialRoomMessageParser = class {
  static {
    __name(this, "SelectInitialRoomMessageParser");
  }
  _status = 0;
  _roomId = 0;
  get status() {
    return this._status;
  }
  get roomId() {
    return this._roomId;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._status = wrapper.readShort();
    this._roomId = wrapper.readInteger();
    return true;
  }
};
