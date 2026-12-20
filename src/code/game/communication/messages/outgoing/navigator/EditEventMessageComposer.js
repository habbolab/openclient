var EditEventMessageComposer = class {
  static {
    __name(this, "EditEventMessageComposer");
  }
  _data = [];
  constructor(adId, name, description) {
    this._data.push(adId);
    this._data.push(name);
    this._data.push(description);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
