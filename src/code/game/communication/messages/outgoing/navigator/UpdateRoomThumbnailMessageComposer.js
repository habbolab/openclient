var UpdateRoomThumbnailMessageComposer = class {
  static {
    __name(this, "UpdateRoomThumbnailMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
  }
  addObj(e, t) {
    this._data.push(e);
    this._data.push(t);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
