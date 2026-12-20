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
  constructor(e, type) {
    this._type = type;
    this._id = getXmlIntAttribute(e, "id");
    this._gender = getXmlAttribute(e, "gender");
    this._clubLevel = getXmlIntAttribute(e, "club");
    this._isColorable = getXmlIntAttribute(e, "colorable") !== 0;
    this._isSelectable = getXmlIntAttribute(e, "selectable") !== 0;
    this._isPreSelectable = getXmlIntAttribute(e, "preselectable") !== 0;
    this._isSellable = getXmlIntAttribute(e, "sellable") !== 0;
    this._parts = [];
    this._hiddenLayers = [];
    for (let a of getXmlChildren(e, "part")) {
      let figurePart = new FigurePart(a);
      let o = this.indexOfPartType(figurePart);
      if (o !== -1) {
        this._parts.splice(o, 0, figurePart);
      } else {
        this._parts.push(figurePart);
      }
    }
    let r = getXmlChildren(e, "hiddenlayers")[0];
    for (let a of getXmlChildren(r, "layer")) this._hiddenLayers.push(getXmlAttribute(a, "parttype"));
  }
  dispose() {
    for (let e of this._parts) e.dispose();
    this._parts = [];
    this._hiddenLayers = [];
  }
  indexOfPartType(figurePart) {
    for (let i = 0; i < this._parts.length; i++) {
      let r = this._parts[i];
      if (r.type === figurePart.type && r.index < figurePart.index) return i;
    }
    return -1;
  }
  getPart(e, t) {
    for (let r of this._parts) if (r.type === e && r.id === t) return r;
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
