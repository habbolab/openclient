var FurnitureRegionData = class FurnitureRegionData extends FurnitureLabelData {
  static {
    __name(this, "FurnitureRegionData");
  }
  _description;
  _xOffset;
  _yOffset;
  _minWidth;
  _minHeight;
  _color;
  _areas;
  constructor(furnitureId, text, description, xOffset, yOffset, minWidth, minHeight, color, areas) {
    super(furnitureId, text, FurnitureLabelData.TYPE_REGION);
    this._description = description;
    this._xOffset = xOffset | 0;
    this._yOffset = yOffset | 0;
    this._minWidth = minWidth | 0;
    this._minHeight = minHeight | 0;
    this._color = color;
    this._areas = areas ?? [];
  }
  get title() {
    return this.text;
  }
  get description() {
    return this._description;
  }
  get xOffset() {
    return this._xOffset;
  }
  get yOffset() {
    return this._yOffset;
  }
  get minWidth() {
    return this._minWidth;
  }
  get minHeight() {
    return this._minHeight;
  }
  get color() {
    return this._color;
  }
  get areas() {
    return this._areas;
  }
  equals(furnitureLabelData) {
    if (
      !(furnitureLabelData instanceof FurnitureRegionData) ||
      !super.equals(furnitureLabelData) ||
      furnitureLabelData.description !== this._description ||
      furnitureLabelData.xOffset !== this._xOffset ||
      furnitureLabelData.yOffset !== this._yOffset ||
      furnitureLabelData.minWidth !== this._minWidth ||
      furnitureLabelData.minHeight !== this._minHeight ||
      furnitureLabelData.color !== this._color
    )
      return false;
    let areas = furnitureLabelData.areas;
    if (areas.length !== this._areas.length) return false;
    for (let i = 0; i < this._areas.length; i++) if (!this._areas[i].equals(areas[i])) return false;
    return true;
  }
};
