var ActionType = class {
  static {
    __name(this, "ActionType");
  }
  _id;
  _value;
  _prevents = [];
  _preventHeadTurn = true;
  _isAnimated = true;
  constructor(xml) {
    this._id = getXmlIntAttribute(xml, "value");
    this._value = getXmlIntAttribute(xml, "value");
    let xmlAttribute = getXmlAttribute(xml, "prevents");
    if (xmlAttribute !== "") {
      this._prevents = xmlAttribute.split(",");
    }
    this._preventHeadTurn = getXmlBooleanAttribute(xml, "preventheadturn", true);
    let xmlAttribute2 = getXmlAttribute(xml, "animated");
    this._isAnimated = xmlAttribute2 === "" ? true : xmlAttribute2 === "true";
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
