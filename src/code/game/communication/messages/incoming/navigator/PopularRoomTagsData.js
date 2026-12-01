var PopularRoomTagsData = class {
  static {
    __name(this, "PopularRoomTagsData");
  }
  _tags = [];
  _disposed = false;
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tags.push(new PopularTagData(e));
  }
  get disposed() {
    return this._disposed;
  }
  get tags() {
    return this._tags;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._tags = null;
    }
  }
};
