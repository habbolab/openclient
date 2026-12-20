var RoomObjectRoomFloorHoleUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(type, id, x = 0, y = 0, width = 0, height = 0, invert = false) {
    super(null, null);
    this._type = type;
    this._id = id;
    this._x = x;
    this._y = y;
    this._width = width;
    this._height = height;
    this._invert = invert;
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
