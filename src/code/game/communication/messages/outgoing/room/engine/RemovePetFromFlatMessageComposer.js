var RemovePetFromFlatMessageComposer = class {
  static {
    __name(this, "RemovePetFromFlatMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
