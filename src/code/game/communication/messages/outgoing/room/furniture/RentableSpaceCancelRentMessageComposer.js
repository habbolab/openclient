var RentableSpaceCancelRentMessageComposer = class {
  static {
    __name(this, "RentableSpaceCancelRentMessageComposer");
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
