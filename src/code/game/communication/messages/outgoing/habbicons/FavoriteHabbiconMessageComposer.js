var FavoriteHabbiconMessageComposer = class {
  static {
    __name(this, "FavoriteHabbiconMessageComposer");
  }
  constructor(habbiconId) {
    this._habbiconId = habbiconId;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
