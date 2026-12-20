var GetClubOffersMessageComposer = class {
  static {
    __name(this, "GetClubOffersMessageComposer");
  }
  _data = [];
  constructor(requestSource) {
    this._data = [requestSource];
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
