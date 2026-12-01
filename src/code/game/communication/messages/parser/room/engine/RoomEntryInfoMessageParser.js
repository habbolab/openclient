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
  parse(e) {
    this._guestRoomId = e.readInteger();
    this._owner = e.readBoolean();
    return true;
  }
};
