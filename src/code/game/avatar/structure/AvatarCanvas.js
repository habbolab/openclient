var AvatarCanvas = class {
  static {
    __name(this, "AvatarCanvas");
  }
  _id;
  _width;
  _height;
  _offset;
  _regPoint;
  constructor(e, t) {
    this._id = getXmlAttribute(e, "id");
    this._width = getXmlIntAttribute(e, "width");
    this._height = getXmlIntAttribute(e, "height");
    this._offset = new FlashPoint(getXmlIntAttribute(e, "dx"), getXmlIntAttribute(e, "dy"));
    this._regPoint = t === "h" ? new FlashPoint((this._width - 64) / 2, 0) : new FlashPoint((this._width - 32) / 2, 0);
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  get offset() {
    return this._offset;
  }
  get id() {
    return this._id;
  }
  get regPoint() {
    return this._regPoint;
  }
};
