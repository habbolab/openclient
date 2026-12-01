var GuideSessionCreateMessageComposer = class {
  static {
    __name(this, "GuideSessionCreateMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t);
  }
  get disposed() {
    return this._disposed;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
    this._disposed = true;
  }
};
