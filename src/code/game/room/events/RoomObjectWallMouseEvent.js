var RoomObjectWallMouseEvent = class extends RoomObjectMouseEvent {
  constructor(
    type,
    roomObject,
    eventId,
    wallLocation,
    wallWidth,
    wallHeight,
    x,
    y,
    direction,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
    buttonDown = false,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, roomObject, eventId, altKey, ctrlKey, shiftKey, buttonDown, bubbles, cancelable);
    this._x = x;
    this._y = y;
    this._direction = direction;
    this._wallLocationVector = new Vector3d();
    this._wallLocationVector.assign(wallLocation);
    this._wallWidth = new Vector3d();
    this._wallWidth.assign(wallWidth);
    this._wallHeight = new Vector3d();
    this._wallHeight.assign(wallHeight);
  }
  static {
    __name(this, "RoomObjectWallMouseEvent");
  }
  _wallLocationVector;
  _wallWidth;
  _wallHeight;
  get wallLocation() {
    return this._wallLocationVector;
  }
  get wallWidth() {
    return this._wallWidth;
  }
  get wallHeight() {
    return this._wallHeight;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get direction() {
    return this._direction;
  }
};
