var BuildersClubPlaceWallItemMessageComposer = class {
  static {
    __name(this, "BuildersClubPlaceWallItemMessageComposer");
  }
  _data = [];
  constructor(pageId, offerId, extraParam, wallLocation, confirmed = false) {
    this._data = [pageId, offerId, extraParam, wallLocation, confirmed];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
