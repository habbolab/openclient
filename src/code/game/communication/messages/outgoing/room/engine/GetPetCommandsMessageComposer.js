var GetPetCommandsMessageComposer = class {
  static {
    __name(this, "GetPetCommandsMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
