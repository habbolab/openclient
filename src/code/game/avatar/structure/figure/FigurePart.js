var FigurePart = class {
  static {
    __name(this, "FigurePart");
  }
  _id;
  _type;
  _breed = -1;
  _colorLayerIndex;
  _index;
  _paletteMapId = -1;
  constructor(xml) {
    this._id = getXmlIntAttribute(xml, "id");
    this._type = getXmlAttribute(xml, "type");
    this._index = getXmlIntAttribute(xml, "index");
    this._colorLayerIndex = getXmlIntAttribute(xml, "colorindex");
    let xmlAttribute = getXmlAttribute(xml, "palettemapid");
    if (xmlAttribute !== "") {
      this._paletteMapId = Number.parseInt(xmlAttribute, 10);
    }
    let breedAttribute = getXmlAttribute(xml, "breed");
    if (breedAttribute !== "") {
      this._breed = Number.parseInt(breedAttribute, 10);
    }
  }
  dispose() {}
  get id() {
    return this._id;
  }
  get type() {
    return this._type;
  }
  get breed() {
    return this._breed;
  }
  get colorLayerIndex() {
    return this._colorLayerIndex;
  }
  get index() {
    return this._index;
  }
  get paletteMap() {
    return this._paletteMapId;
  }
};
