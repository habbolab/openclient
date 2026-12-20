var RentableSpaceRentMessageComposer = class {
  static {
    __name(this, "RentableSpaceRentMessageComposer");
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
