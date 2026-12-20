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
    type,
    roomId,
    objectId,
    category,
    wallLocation,
    x,
    y,
    z,
    direction,
    placedInRoom,
    placedOnFloor,
    placedOnWall,
    instanceData,
    placementSource,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, roomId, objectId, category, bubbles, cancelable);
    this._wallLocation = wallLocation;
    this._x = x;
    this._y = y;
    this._z = z;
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
