var UpdateGuildColorsMessageComposer = class {
  static {
    __name(this, "UpdateGuildColorsMessageComposer");
  }
  _data = [];
  constructor(groupId, t, r) {
    this._data.push(groupId);
    this._data.push(t);
    this._data.push(r);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
