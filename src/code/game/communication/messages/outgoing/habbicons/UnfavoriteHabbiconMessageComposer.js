var UnfavoriteHabbiconMessageComposer = class {
  static {
    __name(this, "UnfavoriteHabbiconMessageComposer");
  }
  constructor(e) {
    this._habbiconId = e;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
