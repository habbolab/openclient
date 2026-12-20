var RemoveSaddleFromPetMessageComposer = class {
  static {
    __name(this, "RemoveSaddleFromPetMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
