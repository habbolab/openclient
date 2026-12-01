var GuideSessionRequesterCancelsMessageComposer = class {
  static {
    __name(this, "GuideSessionRequesterCancelsMessageComposer");
  }
  _data = [];
  _disposed = false;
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
