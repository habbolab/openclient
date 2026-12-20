var RoomEngineRoomData = class {
  static {
    __name(this, "RoomData");
  }
  _roomId;
  _data;
  _floorType = null;
  _wallType = null;
  _landscapeType = null;
  _cameraInitPosition = null;
  constructor(roomId, data) {
    this._roomId = roomId;
    this._data = data;
  }
  get roomId() {
    return this._roomId;
  }
  get data() {
    return this._data;
  }
  get floorType() {
    return this._floorType;
  }
  set floorType(floorType) {
    this._floorType = floorType;
  }
  get wallType() {
    return this._wallType;
  }
  set wallType(wallType) {
    this._wallType = wallType;
  }
  get landscapeType() {
    return this._landscapeType;
  }
  set landscapeType(landscapeType) {
    this._landscapeType = landscapeType;
  }
  get cameraInitPosition() {
    return this._cameraInitPosition;
  }
  set cameraInitPosition(cameraInitPosition) {
    this._cameraInitPosition = cameraInitPosition;
  }
};
