var GuideSessionGetRequesterRoomMessageComposer = class {
  static {
    __name(this, "GuideSessionGetRequesterRoomMessageComposer");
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
