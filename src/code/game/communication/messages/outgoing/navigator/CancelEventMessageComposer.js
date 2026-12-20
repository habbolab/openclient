var CancelEventMessageComposer = class {
  static {
    __name(this, "CancelEventMessageComposer");
  }
  _data = [];
  constructor(adId) {
    this._data.push(adId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
