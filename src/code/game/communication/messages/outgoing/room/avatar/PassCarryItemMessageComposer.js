var PassCarryItemMessageComposer = class {
  static {
    __name(this, "PassCarryItemMessageComposer");
  }
  constructor(e) {
    this._userId = e;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
