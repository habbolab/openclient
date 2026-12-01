var RecolorFurnitureMessageComposer = class {
  static {
    __name(this, "RecolorFurnitureMessageComposer");
  }
  _data;
  constructor(e, t, r) {
    this._data = [e | 0, t | 0, ((r >>> 0) >> 16) & 255, ((r >>> 0) >> 8) & 255, (r >>> 0) & 255];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
