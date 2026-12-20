var ApplySnapshotMessageComposer = class {
  static {
    __name(this, "ApplySnapshotMessageComposer");
  }
  _data = [];
  constructor(wiredId) {
    this._data.push(wiredId);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
