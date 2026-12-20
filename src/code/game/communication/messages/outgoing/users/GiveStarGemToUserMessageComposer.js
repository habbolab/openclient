var GiveStarGemToUserMessageComposer = class {
  static {
    __name(this, "GiveStarGemToUserMessageComposer");
  }
  _data = [];
  constructor(userId) {
    this._data.push(userId);
    this._data.push(1);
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
