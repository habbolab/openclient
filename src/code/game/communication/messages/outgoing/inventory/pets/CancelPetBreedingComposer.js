var CancelPetBreedingComposer = class {
  static {
    __name(this, "CancelPetBreedingComposer");
  }
  _data = [];
  constructor(stuffId) {
    this._data.push(stuffId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
