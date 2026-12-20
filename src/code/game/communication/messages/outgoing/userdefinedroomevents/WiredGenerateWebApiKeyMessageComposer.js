var WiredGenerateWebApiKeyMessageComposer = class {
  static {
    __name(this, "WiredGenerateWebApiKeyMessageComposer");
  }
  _data = [];
  constructor(wiredId, isReadKey) {
    this._data.push(wiredId);
    this._data.push(isReadKey);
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
