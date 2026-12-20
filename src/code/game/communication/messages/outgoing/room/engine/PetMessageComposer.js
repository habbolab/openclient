var PetMessageComposer = class {
  static {
    __name(this, "PetMessageComposer");
  }
  _data = [];
  constructor(petId) {
    this._data.push(petId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
