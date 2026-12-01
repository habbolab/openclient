var LiftedRoomData = class {
  static {
    __name(this, "LiftedRoomData");
  }
  _flatId;
  _areaId;
  _image;
  _caption;
  constructor(e) {
    this._flatId = e.readInteger();
    this._areaId = e.readInteger();
    this._image = e.readString();
    this._caption = e.readString();
  }
  get flatId() {
    return this._flatId;
  }
  get areaId() {
    return this._areaId;
  }
  get image() {
    return this._image;
  }
  get caption() {
    return this._caption;
  }
};
