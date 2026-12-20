var GuideSessionMessageMessageComposer = class {
  static {
    __name(this, "GuideSessionMessageMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(message) {
    this._data.push(message);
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
