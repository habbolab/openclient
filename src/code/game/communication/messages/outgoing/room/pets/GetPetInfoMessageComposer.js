var GetPetInfoMessageComposer = class {
  static {
    __name(this, "GetPetInfoMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
