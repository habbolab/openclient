var SelfDonateItemMessageComposer = class {
  static {
    __name(this, "SelfDonateItemMessageComposer");
  }
  _data = [];
  constructor(isWallItem, typeId, legacyPosterId, a, s = "") {
    this._data.push(isWallItem);
    this._data.push(typeId);
    this._data.push(legacyPosterId ?? "");
    this._data.push(a, s);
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
