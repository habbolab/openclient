var ClaimHabbiconMessageComposer = class {
  static {
    __name(this, "ClaimHabbiconMessageComposer");
  }
  constructor(e) {
    this._habbiconId = e;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
