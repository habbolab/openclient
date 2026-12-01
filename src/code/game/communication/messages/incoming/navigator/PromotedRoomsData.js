var PromotedRoomsData = class {
  static {
    __name(this, "PromotedRoomsData");
  }
  _entries = [];
  _disposed = false;
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._entries.push(new PromotedRoomCategoryData(e));
  }
  get disposed() {
    return this._disposed;
  }
  get entries() {
    return this._entries;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._entries) for (let e of this._entries) e.dispose();
      this._entries = null;
    }
  }
};
