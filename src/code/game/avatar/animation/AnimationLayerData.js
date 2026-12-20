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
  constructor(e, type, actionDefinition) {
    this._id = getXmlAttribute(e, "id");
    this._animationFrame = getXmlIntAttribute(e, "frame");
    this._frameSourceIsCounter = getXmlAttribute(e, "frameSource") === "counter";
    this._dx = getXmlIntAttribute(e, "dx");
    this._dy = getXmlIntAttribute(e, "dy");
    this._dz = getXmlIntAttribute(e, "dz");
    this._directionOffset = getXmlIntAttribute(e, "dd");
    this._type = type;
    this._base = getXmlAttribute(e, "base");
    for (let a of getXmlChildren(e, "item")) this._items.add(getXmlAttribute(a, "id"), getXmlAttribute(a, "base"));
    if (actionDefinition != null) {
      this._action = new ActiveActionData(actionDefinition.state, this.base);
      this._action.definition = actionDefinition;
    }
  }
  get items() {
    return this._items;
  }
  baseAsInt() {
    let e = 0;
    for (let i = 0; i < this._base.length; i++) e += this._base.charCodeAt(i);
    return e;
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
