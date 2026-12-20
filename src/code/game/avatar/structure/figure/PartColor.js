var PartColor = class {
  static {
    __name(this, "PartColor");
  }
  _id;
  _index;
  _clubLevel;
  _isSelectable = false;
  _rgb;
  _r_;
  _g_;
  _b;
  _redMultiplier;
  _greenMultiplier;
  _blueMultiplier;
  _colorTransform;
  constructor(e) {
    this._id = getXmlIntAttribute(e, "id");
    this._index = getXmlIntAttribute(e, "index");
    this._clubLevel = getXmlIntAttribute(e, "club");
    this._isSelectable = getXmlIntAttribute(e, "selectable") !== 0;
    let xmlText = getXmlText(e, "0");
    this._rgb = Number.parseInt(xmlText, 16) >>> 0;
    this._r_ = (this._rgb >> 16) & 255;
    this._g_ = (this._rgb >> 8) & 255;
    this._b = this._rgb & 255;
    this._redMultiplier = this._r_ / 255;
    this._greenMultiplier = this._g_ / 255;
    this._blueMultiplier = this._b / 255;
    this._colorTransform = new ColorTransform(this._redMultiplier, this._greenMultiplier, this._blueMultiplier);
  }
  get colorTransform() {
    return this._colorTransform;
  }
  get redMultiplier() {
    return this._redMultiplier;
  }
  get greenMultiplier() {
    return this._greenMultiplier;
  }
  get blueMultiplier() {
    return this._blueMultiplier;
  }
  get rgb() {
    return this._rgb;
  }
  get r() {
    return this._r_;
  }
  get g() {
    return this._g_;
  }
  get b() {
    return this._b;
  }
  get id() {
    return this._id;
  }
  get index() {
    return this._index;
  }
  get clubLevel() {
    return this._clubLevel;
  }
  get isSelectable() {
    return this._isSelectable;
  }
};
