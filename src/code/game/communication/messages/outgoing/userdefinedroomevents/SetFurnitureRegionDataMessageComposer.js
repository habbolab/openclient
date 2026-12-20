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
    for (let area of areas) this._array.push(area.x | 0, area.y | 0, area.width | 0, area.height | 0);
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
