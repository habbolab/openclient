var ActionType = class {
  static {
    __name(this, "ActionType");
  }
  _id;
  _value;
  _prevents = [];
  _preventHeadTurn = true;
  _isAnimated = true;
  constructor(e) {
    this._id = getXmlIntAttribute(e, "value");
    this._value = getXmlIntAttribute(e, "value");
    let t = getXmlAttribute(e, "prevents");
    if (t !== "") {
      this._prevents = t.split(",");
    }
    this._preventHeadTurn = getXmlBooleanAttribute(e, "preventheadturn", true);
    let r = getXmlAttribute(e, "animated");
    this._isAnimated = r === "" ? true : r === "true";
  }
  get id() {
    return this._id;
  }
  get value() {
    return this._value;
  }
  get prevents() {
    return this._prevents;
  }
  get preventHeadTurn() {
    return this._preventHeadTurn;
  }
  get isAnimated() {
    return this._isAnimated;
  }
};
