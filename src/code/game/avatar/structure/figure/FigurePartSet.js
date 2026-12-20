var FigurePartSet = class {
  static {
    __name(this, "FigurePartSet");
  }
  _type;
  _id;
  _gender;
  _clubLevel;
  _isColorable;
  _isSelectable;
  _parts;
  _hiddenLayers;
  _isPreSelectable;
  _isSellable;
  constructor(xml, type) {
    this._type = type;
    this._id = getXmlIntAttribute(xml, "id");
    this._gender = getXmlAttribute(xml, "gender");
    this._clubLevel = getXmlIntAttribute(xml, "club");
    this._isColorable = getXmlIntAttribute(xml, "colorable") !== 0;
    this._isSelectable = getXmlIntAttribute(xml, "selectable") !== 0;
    this._isPreSelectable = getXmlIntAttribute(xml, "preselectable") !== 0;
    this._isSellable = getXmlIntAttribute(xml, "sellable") !== 0;
    this._parts = [];
    this._hiddenLayers = [];
    for (let partXml of getXmlChildren(xml, "part")) {
      let figurePart = new FigurePart(partXml);
      let insertIndex = this.indexOfPartType(figurePart);
      if (insertIndex !== -1) {
        this._parts.splice(insertIndex, 0, figurePart);
      } else {
        this._parts.push(figurePart);
      }
    }
    let hiddenLayersXml = getXmlChildren(xml, "hiddenlayers")[0];
    for (let layerXml of getXmlChildren(hiddenLayersXml, "layer"))
      this._hiddenLayers.push(getXmlAttribute(layerXml, "parttype"));
  }
  dispose() {
    for (let part of this._parts) part.dispose();
    this._parts = [];
    this._hiddenLayers = [];
  }
  indexOfPartType(figurePart) {
    for (let i = 0; i < this._parts.length; i++) {
      let part = this._parts[i];
      if (part.type === figurePart.type && part.index < figurePart.index) return i;
    }
    return -1;
  }
  getPart(type, id) {
    for (let part of this._parts) if (part.type === type && part.id === id) return part;
    return null;
  }
  get type() {
    return this._type;
  }
  get id() {
    return this._id;
  }
  get gender() {
    return this._gender;
  }
  get clubLevel() {
    return this._clubLevel;
  }
  get isColorable() {
    return this._isColorable;
  }
  get isSelectable() {
    return this._isSelectable;
  }
  get hiddenLayers() {
    return this._isPreSelectable;
  }
  get isSellable() {
    return this._isSellable;
  }
  get parts() {
    return this._parts;
  }
  get isPreSelectable() {
    return this._hiddenLayers;
  }
};
