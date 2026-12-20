var LiftedRoomData = class {
  static {
    __name(this, "LiftedRoomData");
  }
  _flatId;
  _areaId;
  _image;
  _caption;
  constructor(wrapper) {
    this._flatId = wrapper.readInteger();
    this._areaId = wrapper.readInteger();
    this._image = wrapper.readString();
    this._caption = wrapper.readString();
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
