var RoomModerationData = class {
  static {
    __name(this, "RoomModerationData");
  }
  _flatId;
  _userCount;
  _ownerInRoom;
  _ownerId;
  _ownerName;
  _room;
  _disposed = false;
  constructor(e) {
    this._flatId = e.readInteger();
    this._userCount = e.readInteger();
    this._ownerInRoom = e.readBoolean();
    this._ownerId = e.readInteger();
    this._ownerName = e.readString();
    this._room = new RoomData(e);
  }
  get flatId() {
    return this._flatId;
  }
  get userCount() {
    return this._userCount;
  }
  get ownerInRoom() {
    return this._ownerInRoom;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get room() {
    return this._room;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._room?.dispose();
      this._room = null;
    }
  }
};
