var GetBadgeInfoComposer = class {
  static {
    __name(this, "GetBadgeInfoComposer");
  }
  _data;
  constructor(e) {
    this._data = [e];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
