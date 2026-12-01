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
  constructor(e, t, r, a, s, o, d, c, f) {
    super(e, t, FurnitureLabelData.TYPE_REGION);
    this._description = r;
    this._xOffset = a | 0;
    this._yOffset = s | 0;
    this._minWidth = o | 0;
    this._minHeight = d | 0;
    this._color = c;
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
  equals(e) {
    if (
      !(e instanceof FurnitureRegionData) ||
      !super.equals(e) ||
      e.description !== this._description ||
      e.xOffset !== this._xOffset ||
      e.yOffset !== this._yOffset ||
      e.minWidth !== this._minWidth ||
      e.minHeight !== this._minHeight ||
      e.color !== this._color
    )
      return false;
    let t = e.areas;
    if (t.length !== this._areas.length) return false;
    for (let r = 0; r < this._areas.length; r++) if (!this._areas[r].equals(t[r])) return false;
    return true;
  }
};
