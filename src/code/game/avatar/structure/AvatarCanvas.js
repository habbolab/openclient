var AvatarCanvas = class {
  static {
    __name(this, "AvatarCanvas");
  }
  _id;
  _width;
  _height;
  _offset;
  _regPoint;
  constructor(xml, scale) {
    this._id = getXmlAttribute(xml, "id");
    this._width = getXmlIntAttribute(xml, "width");
    this._height = getXmlIntAttribute(xml, "height");
    this._offset = new FlashPoint(getXmlIntAttribute(xml, "dx"), getXmlIntAttribute(xml, "dy"));
    this._regPoint =
      scale === "h" ? new FlashPoint((this._width - 64) / 2, 0) : new FlashPoint((this._width - 32) / 2, 0);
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
