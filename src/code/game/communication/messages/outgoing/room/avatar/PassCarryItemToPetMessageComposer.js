var PassCarryItemToPetMessageComposer = class {
  static {
    __name(this, "PassCarryItemToPetMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
