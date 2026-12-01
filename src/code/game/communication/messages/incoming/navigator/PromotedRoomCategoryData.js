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
  constructor(e) {
    this._code = e.readString();
    this._leaderFigure = e.readString();
    let t = e.readInteger();
    this._bestRoom = new GuestRoomData(e);
    for (let r = 1; r < t; r++) this._rooms.push(new GuestRoomData(e));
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
  set open(e) {
    this._open = e;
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
  set figurePending(e) {
    this._figurePending = e;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._bestRoom?.dispose();
      this._bestRoom = null;
      if (this._rooms) for (let e of this._rooms) e.dispose();
      this._rooms = null;
    }
  }
};
