var RecolorFurnitureMessageComposer = class {
  static {
    __name(this, "RecolorFurnitureMessageComposer");
  }
  _data;
  constructor(furniId, scope, color) {
    this._data = [furniId | 0, scope | 0, ((color >>> 0) >> 16) & 255, ((color >>> 0) >> 8) & 255, (color >>> 0) & 255];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
