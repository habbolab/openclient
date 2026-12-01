var FavoriteHabbiconMessageComposer = class {
  static {
    __name(this, "FavoriteHabbiconMessageComposer");
  }
  constructor(e) {
    this._habbiconId = e;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
