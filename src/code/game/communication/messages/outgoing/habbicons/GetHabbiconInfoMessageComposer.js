var GetHabbiconInfoMessageComposer = class {
  static {
    __name(this, "GetHabbiconInfoMessageComposer");
  }
  constructor(e) {
    this._habbiconId = e;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
