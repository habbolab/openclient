var PickUpAllItemsFromRoomResultParser = class {
  static {
    __name(this, "PickUpAllItemsFromRoomResultParser");
  }
  _roomId = 0;
  _success = false;
  get roomId() {
    return this._roomId;
  }
  get success() {
    return this._success;
  }
  flush() {
    this._roomId = 0;
    this._success = false;
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._success = e.readBoolean();
    return true;
  }
};
