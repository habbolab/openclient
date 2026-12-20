var ConfirmPetBreedingComposer = class {
  static {
    __name(this, "ConfirmPetBreedingComposer");
  }
  _data = [];
  constructor(stuffId, petName, requestPetWebId, targetPetWebId) {
    this._data.push(stuffId);
    this._data.push(petName);
    this._data.push(requestPetWebId);
    this._data.push(targetPetWebId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
