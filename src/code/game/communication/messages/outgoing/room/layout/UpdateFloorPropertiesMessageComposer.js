var UpdateFloorPropertiesMessageComposer = class {
  static {
    __name(this, "UpdateFloorPropertiesMessageComposer");
  }
  _data;
  constructor(
    heightMap,
    entryX = -1,
    entryY = -1,
    entryDirection = -1,
    wallThickness = -1,
    floorThickness = -1,
    wallHeight = -1,
  ) {
    if (entryX === -1 && entryY === -1 && entryDirection === -1 && wallThickness === -1 && floorThickness === -1) {
      this._data = [heightMap];
    } else {
      if (wallHeight === -1) {
        this._data = [heightMap, entryX, entryY, entryDirection, wallThickness, floorThickness];
      } else {
        this._data = [heightMap, entryX, entryY, entryDirection, wallThickness, floorThickness, wallHeight];
      }
    }
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
