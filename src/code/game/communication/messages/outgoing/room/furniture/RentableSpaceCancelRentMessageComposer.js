var RentableSpaceCancelRentMessageComposer = class {
  static {
    __name(this, "RentableSpaceCancelRentMessageComposer");
  }
  _data;
  constructor(objectId) {
    this._data = [objectId];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
