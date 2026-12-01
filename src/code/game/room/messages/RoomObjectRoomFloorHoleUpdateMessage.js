var RoomObjectRoomFloorHoleUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a = 0, s = 0, o = 0, d = 0, c = false) {
    super(null, null);
    this._type = t;
    this._id = r;
    this._x = a;
    this._y = s;
    this._width = o;
    this._height = d;
    this._invert = c;
  }
  static {
    __name(this, "RoomObjectRoomFloorHoleUpdateMessage");
  }
  static ADD_HOLE = "RORPFHUM_ADD";
  static REMOVE_HOLE = "RORPFHUM_REMOVE";
  get type() {
    return this._type;
  }
  get id() {
    return this._id;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  get invert() {
    return this._invert;
  }
};
