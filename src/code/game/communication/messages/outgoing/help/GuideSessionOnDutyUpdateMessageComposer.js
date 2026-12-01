var GuideSessionOnDutyUpdateMessageComposer = class {
  static {
    __name(this, "GuideSessionOnDutyUpdateMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(e, t, r, a) {
    this._data = [e, t, r, a];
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
