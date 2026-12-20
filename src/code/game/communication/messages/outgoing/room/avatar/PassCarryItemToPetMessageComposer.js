var PassCarryItemToPetMessageComposer = class {
  static {
    __name(this, "PassCarryItemToPetMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
