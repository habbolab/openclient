var AnimationFrame = class {
  static {
    __name(this, "AnimationFrame");
  }
  _number;
  _assetPartDefinition;
  constructor(e) {
    this._number = getXmlIntAttribute(e, "number");
    this._assetPartDefinition = getXmlAttribute(e, "assetpartdefinition");
  }
  get number() {
    return this._number;
  }
  get assetPartDefinition() {
    return this._assetPartDefinition;
  }
};
