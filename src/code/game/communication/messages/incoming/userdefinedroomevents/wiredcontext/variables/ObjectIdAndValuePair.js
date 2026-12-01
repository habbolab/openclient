var ObjectIdAndValuePair = class {
  static {
    __name(this, "ObjectIdAndValuePair");
  }
  _objectId;
  _value;
  constructor(e) {
    this._objectId = e.readInteger();
    this._value = e.readInteger();
  }
  get objectId() {
    return this._objectId;
  }
  get value() {
    return this._value;
  }
};
