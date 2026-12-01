var GetClubOffersMessageComposer = class {
  static {
    __name(this, "GetClubOffersMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data = [e];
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
