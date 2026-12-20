var GuideSessionGuideDecidesMessageComposer = class {
  static {
    __name(this, "GuideSessionGuideDecidesMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(accepted) {
    this._data.push(accepted);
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
