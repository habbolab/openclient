var GiveSupplementToPetMessageComposer = class {
  static {
    __name(this, "GiveSupplementToPetMessageComposer");
  }
  _data = [];
  constructor(petId, supplementType) {
    this._data.push(petId);
    this._data.push(supplementType);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
