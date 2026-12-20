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
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._success = wrapper.readBoolean();
    return true;
  }
};
