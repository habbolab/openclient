var GetHabbiconInfoMessageComposer = class {
  static {
    __name(this, "GetHabbiconInfoMessageComposer");
  }
  constructor(habbiconId) {
    this._habbiconId = habbiconId;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
