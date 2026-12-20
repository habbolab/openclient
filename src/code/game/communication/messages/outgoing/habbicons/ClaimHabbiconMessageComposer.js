var ClaimHabbiconMessageComposer = class {
  static {
    __name(this, "ClaimHabbiconMessageComposer");
  }
  constructor(habbiconId) {
    this._habbiconId = habbiconId;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
