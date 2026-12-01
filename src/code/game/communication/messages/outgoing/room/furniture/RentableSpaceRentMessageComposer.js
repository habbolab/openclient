var RentableSpaceRentMessageComposer = class {
  static {
    __name(this, "RentableSpaceRentMessageComposer");
  }
  _data;
  constructor(e) {
    this._data = [e];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
