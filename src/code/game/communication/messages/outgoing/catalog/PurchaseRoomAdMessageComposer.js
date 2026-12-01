var PurchaseRoomAdMessageComposer = class {
  static {
    __name(this, "PurchaseRoomAdMessageComposer");
  }
  _data = [];
  constructor(e, t, r, a, s, o, d) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
    this._data.push(o);
    this._data.push(d);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
