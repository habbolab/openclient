var RoomEntryInfoMessageParser = class {
  static {
    __name(this, "RoomEntryInfoMessageParser");
  }
  _guestRoomId = 0;
  _owner = false;
  get guestRoomId() {
    return this._guestRoomId;
  }
  get owner() {
    return this._owner;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._guestRoomId = wrapper.readInteger();
    this._owner = wrapper.readBoolean();
    return true;
  }
};
