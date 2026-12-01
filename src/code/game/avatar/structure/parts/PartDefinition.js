var PartDefinition = class {
  static {
    __name(this, "PartDefinition");
  }
  _setType;
  _flippedSetType;
  _removeSetType;
  _appendToFigure = false;
  _staticId = -1;
  constructor(e) {
    this._setType = getXmlAttribute(e, "set-type");
    this._flippedSetType = getXmlAttribute(e, "flipped-set-type");
    this._removeSetType = getXmlAttribute(e, "remove-set-type");
  }
  hasStaticId() {
    return this._staticId >= 0;
  }
  get staticId() {
    return this._staticId;
  }
  set staticId(e) {
    this._staticId = e;
  }
  get setType() {
    return this._setType;
  }
  get flippedSetType() {
    return this._flippedSetType;
  }
  set flippedSetType(e) {
    this._flippedSetType = e;
  }
  get removeSetType() {
    return this._removeSetType;
  }
  get appendToFigure() {
    return this._appendToFigure;
  }
  set appendToFigure(e) {
    this._appendToFigure = e;
  }
};
