var RoomEngineObjectPlacedEvent = class extends RoomEngineObjectEvent {
  static {
    __name(this, "RoomEngineObjectPlacedEvent");
  }
  _wallLocation;
  _x;
  _y;
  _z;
  _direction;
  _placedInRoom;
  _placedOnFloor;
  _placedOnWall;
  _instanceData;
  _placementSource;
  constructor(
    e,
    t,
    r,
    a,
    wallLocation,
    o,
    d,
    c,
    direction,
    placedInRoom,
    placedOnFloor,
    placedOnWall,
    instanceData,
    placementSource,
    m = false,
    v = false,
  ) {
    super(e, t, r, a, m, v);
    this._wallLocation = wallLocation;
    this._x = o;
    this._y = d;
    this._z = c;
    this._direction = direction;
    this._placedInRoom = placedInRoom;
    this._placedOnFloor = placedOnFloor;
    this._placedOnWall = placedOnWall;
    this._instanceData = instanceData;
    this._placementSource = placementSource;
  }
  get wallLocation() {
    return this._wallLocation;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get z() {
    return this._z;
  }
  get direction() {
    return this._direction;
  }
  get placedInRoom() {
    return this._placedInRoom;
  }
  get placedOnFloor() {
    return this._placedOnFloor;
  }
  get placedOnWall() {
    return this._placedOnWall;
  }
  get instanceData() {
    return this._instanceData;
  }
  get placementSource() {
    return this._placementSource;
  }
};
