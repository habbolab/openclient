var PromotedRoomCategoryData = class {
  static {
    __name(this, "PromotedRoomCategoryData");
  }
  _code;
  _leaderFigure;
  _bestRoom;
  _rooms = [];
  _open = false;
  _figurePending = false;
  _disposed = false;
  constructor(wrapper) {
    this._code = wrapper.readString();
    this._leaderFigure = wrapper.readString();
    let count = wrapper.readInteger();
    this._bestRoom = new GuestRoomData(wrapper);
    for (let i = 1; i < count; i++) this._rooms.push(new GuestRoomData(wrapper));
  }
  get disposed() {
    return this._disposed;
  }
  get code() {
    return this._code;
  }
  get leaderFigure() {
    return this._leaderFigure;
  }
  get rooms() {
    return this._rooms;
  }
  get open() {
    return this._open;
  }
  set open(open) {
    this._open = open;
  }
  toggleOpen() {
    this._open = !this._open;
  }
  get bestRoom() {
    return this._bestRoom;
  }
  get figurePending() {
    return this._figurePending;
  }
  set figurePending(figurePending) {
    this._figurePending = figurePending;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._bestRoom?.dispose();
      this._bestRoom = null;
      if (this._rooms) for (let room of this._rooms) room.dispose();
      this._rooms = null;
    }
  }
};
