var BuildersClubPlaceRoomItemMessageComposer = class {
  static {
    __name(this, "BuildersClubPlaceRoomItemMessageComposer");
  }
  _data = [];
  constructor(pageId, offerId, extraParam, x, y, direction, confirmed = false) {
    this._data = [pageId, offerId, extraParam, x | 0, y | 0, direction | 0, confirmed];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
