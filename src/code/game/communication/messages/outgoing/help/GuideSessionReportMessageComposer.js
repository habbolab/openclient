var GuideSessionReportMessageComposer = class {
  static {
    __name(this, "GuideSessionReportMessageComposer");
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
