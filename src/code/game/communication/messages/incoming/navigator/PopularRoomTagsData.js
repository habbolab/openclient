var PopularRoomTagsData = class {
  static {
    __name(this, "PopularRoomTagsData");
  }
  _tags = [];
  _disposed = false;
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tags.push(new PopularTagData(wrapper));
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
