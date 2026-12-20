var PromotedRoomsData = class {
  static {
    __name(this, "PromotedRoomsData");
  }
  _entries = [];
  _disposed = false;
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._entries.push(new PromotedRoomCategoryData(wrapper));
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
      if (this._entries) for (let entry of this._entries) entry.dispose();
      this._entries = null;
    }
  }
};
