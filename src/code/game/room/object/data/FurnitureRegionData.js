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
  constructor(e, t, description, a, s, o, d, color, f) {
    super(e, t, FurnitureLabelData.TYPE_REGION);
    this._description = description;
    this._xOffset = a | 0;
    this._yOffset = s | 0;
    this._minWidth = o | 0;
    this._minHeight = d | 0;
    this._color = color;
    this._areas = f ?? [];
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
