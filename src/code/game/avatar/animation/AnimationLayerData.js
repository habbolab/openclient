var AnimationLayerData = class {
  static {
    __name(this, "AnimationLayerData");
  }
  static TYPE_BODYPART = "bodypart";
  static TYPE_FX = "fx";
  _id;
  _action = null;
  _animationFrame;
  _frameSourceIsCounter;
  _dx;
  _dy;
  _dz;
  _directionOffset;
  _type;
  _base;
  _items = new HabboMap();
  constructor(xml, type, actionDefinition) {
    this._id = getXmlAttribute(xml, "id");
    this._animationFrame = getXmlIntAttribute(xml, "frame");
    this._frameSourceIsCounter = getXmlAttribute(xml, "frameSource") === "counter";
    this._dx = getXmlIntAttribute(xml, "dx");
    this._dy = getXmlIntAttribute(xml, "dy");
    this._dz = getXmlIntAttribute(xml, "dz");
    this._directionOffset = getXmlIntAttribute(xml, "dd");
    this._type = type;
    this._base = getXmlAttribute(xml, "base");
    for (let itemXml of getXmlChildren(xml, "item"))
      this._items.add(getXmlAttribute(itemXml, "id"), getXmlAttribute(itemXml, "base"));
    if (actionDefinition != null) {
      this._action = new ActiveActionData(actionDefinition.state, this.base);
      this._action.definition = actionDefinition;
    }
  }
  get items() {
    return this._items;
  }
  baseAsInt() {
    let sum = 0;
    for (let i = 0; i < this._base.length; i++) sum += this._base.charCodeAt(i);
    return sum;
  }
  get id() {
    return this._id;
  }
  get animationFrame() {
    return this._animationFrame;
  }
  get dx() {
    return this._dx;
  }
  get dy() {
    return this._dy;
  }
  get dz() {
    return this._dz;
  }
  get directionOffset() {
    return this._directionOffset;
  }
  get type() {
    return this._type;
  }
  get base() {
    return this._base;
  }
  get action() {
    return this._action;
  }
};
