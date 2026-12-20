var UnfavoriteHabbiconMessageComposer = class {
  static {
    __name(this, "UnfavoriteHabbiconMessageComposer");
  }
  constructor(habbiconId) {
    this._habbiconId = habbiconId;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
