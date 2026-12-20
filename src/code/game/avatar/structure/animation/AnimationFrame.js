var AnimationFrame = class {
  static {
    __name(this, "AnimationFrame");
  }
  _number;
  _assetPartDefinition;
  constructor(xml) {
    this._number = getXmlIntAttribute(xml, "number");
    this._assetPartDefinition = getXmlAttribute(xml, "assetpartdefinition");
  }
  get number() {
    return this._number;
  }
  get assetPartDefinition() {
    return this._assetPartDefinition;
  }
};
