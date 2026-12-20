var SetFurnitureRegionDataMessageComposer = class {
  static {
    __name(this, "SetFurnitureRegionDataMessageComposer");
  }
  _array = [];
  constructor(furnitureRegionData) {
    this._array.push(
      furnitureRegionData.furnitureId,
      furnitureRegionData.title,
      furnitureRegionData.description,
      furnitureRegionData.xOffset,
      furnitureRegionData.yOffset,
      furnitureRegionData.minWidth,
      furnitureRegionData.minHeight,
      furnitureRegionData.color,
    );
    let areas = furnitureRegionData.areas;
    this._array.push(areas.length);
    for (let r of areas) this._array.push(r.x | 0, r.y | 0, r.width | 0, r.height | 0);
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
