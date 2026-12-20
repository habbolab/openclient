var GuideSessionFeedbackMessageComposer = class {
  static {
    __name(this, "GuideSessionFeedbackMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(recommended) {
    this._data.push(recommended);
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
