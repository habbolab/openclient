var GetPetInfoMessageComposer = class {
  static {
    __name(this, "GetPetInfoMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
