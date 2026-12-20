var RoomObjectFurnitureRegionUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(
    title,
    description = null,
    xOffset = 0,
    yOffset = 0,
    minWidth = 0,
    minHeight = 0,
    color = null,
    areas = null,
  ) {
    super(null, null);
    this._title = title;
    this._description = description;
    this._xOffset = xOffset;
    this._yOffset = yOffset;
    this._minWidth = minWidth;
    this._minHeight = minHeight;
    this._color = color;
    this._areas = areas;
    this._xOffset |= 0;
    this._yOffset |= 0;
    this._minWidth |= 0;
    this._minHeight |= 0;
  }
  static {
    __name(this, "RoomObjectFurnitureRegionUpdateMessage");
  }
  get title() {
    return this._title;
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
};
