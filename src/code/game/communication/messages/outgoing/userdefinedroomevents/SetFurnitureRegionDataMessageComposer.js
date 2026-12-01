var SetFurnitureRegionDataMessageComposer = class {
  static {
    __name(this, "SetFurnitureRegionDataMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e.furnitureId, e.title, e.description, e.xOffset, e.yOffset, e.minWidth, e.minHeight, e.color);
    let t = e.areas;
    this._array.push(t.length);
    for (let r of t) this._array.push(r.x | 0, r.y | 0, r.width | 0, r.height | 0);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
