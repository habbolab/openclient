var RoomObjectFurnitureRegionUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r = null, a = 0, s = 0, o = 0, d = 0, c = null, f = null) {
    super(null, null);
    this._title = t;
    this._description = r;
    this._xOffset = a;
    this._yOffset = s;
    this._minWidth = o;
    this._minHeight = d;
    this._color = c;
    this._areas = f;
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
