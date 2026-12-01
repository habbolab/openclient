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
  constructor(e, t) {
    this._roomId = e;
    this._data = t;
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
  set floorType(e) {
    this._floorType = e;
  }
  get wallType() {
    return this._wallType;
  }
  set wallType(e) {
    this._wallType = e;
  }
  get landscapeType() {
    return this._landscapeType;
  }
  set landscapeType(e) {
    this._landscapeType = e;
  }
  get cameraInitPosition() {
    return this._cameraInitPosition;
  }
  set cameraInitPosition(e) {
    this._cameraInitPosition = e;
  }
};
