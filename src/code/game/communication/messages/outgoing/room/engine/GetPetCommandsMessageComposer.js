var GetPetCommandsMessageComposer = class {
  static {
    __name(this, "GetPetCommandsMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
