var ModToolPreferencesComposer = class {
  static {
    __name(this, "ModToolPreferencesComposer");
  }
  _data = [];
  constructor(windowX, windowY, windowWidth, windowHeight) {
    this._data.push(windowX);
    this._data.push(windowY);
    this._data.push(windowWidth);
    this._data.push(windowHeight);
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
