var RemoveSaddleFromPetMessageComposer = class {
  static {
    __name(this, "RemoveSaddleFromPetMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
