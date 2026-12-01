var GetNftCollectionsMessageComposer = class {
  static {
    __name(this, "GetNftCollectionsMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
