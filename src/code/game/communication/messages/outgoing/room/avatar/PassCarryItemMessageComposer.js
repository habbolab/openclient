var PassCarryItemMessageComposer = class {
  static {
    __name(this, "PassCarryItemMessageComposer");
  }
  constructor(userId) {
    this._userId = userId;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
