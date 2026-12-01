var GuideSessionGuideDecidesMessageComposer = class {
  static {
    __name(this, "GuideSessionGuideDecidesMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(e) {
    this._data.push(e);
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
