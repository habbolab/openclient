var GuideSessionCreateMessageComposer = class {
  static {
    __name(this, "GuideSessionCreateMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(requestType, message) {
    this._data.push(requestType);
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
