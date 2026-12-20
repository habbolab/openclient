var PartDefinition = class {
  static {
    __name(this, "PartDefinition");
  }
  _setType;
  _flippedSetType;
  _removeSetType;
  _appendToFigure = false;
  _staticId = -1;
  constructor(xml) {
    this._setType = getXmlAttribute(xml, "set-type");
    this._flippedSetType = getXmlAttribute(xml, "flipped-set-type");
    this._removeSetType = getXmlAttribute(xml, "remove-set-type");
  }
  hasStaticId() {
    return this._staticId >= 0;
  }
  get staticId() {
    return this._staticId;
  }
  set staticId(staticId) {
    this._staticId = staticId;
  }
  get setType() {
    return this._setType;
  }
  get flippedSetType() {
    return this._flippedSetType;
  }
  set flippedSetType(flippedSetType) {
    this._flippedSetType = flippedSetType;
  }
  get removeSetType() {
    return this._removeSetType;
  }
  get appendToFigure() {
    return this._appendToFigure;
  }
  set appendToFigure(appendToFigure) {
    this._appendToFigure = appendToFigure;
  }
};
