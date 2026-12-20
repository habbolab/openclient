var UpdateGuildColorsMessageComposer = class {
  static {
    __name(this, "UpdateGuildColorsMessageComposer");
  }
  _data = [];
  constructor(groupId, primaryColorId, secondaryColorId) {
    this._data.push(groupId);
    this._data.push(primaryColorId);
    this._data.push(secondaryColorId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
