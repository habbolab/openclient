var RespectPetMessageComposer = class {
  static {
    __name(this, "RespectPetMessageComposer");
  }
  _data = [];
  constructor(petId) {
    this._data.push(petId);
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
