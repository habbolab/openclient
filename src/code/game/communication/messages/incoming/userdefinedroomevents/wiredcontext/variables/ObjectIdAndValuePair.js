var ObjectIdAndValuePair = class {
  static {
    __name(this, "ObjectIdAndValuePair");
  }
  _objectId;
  _value;
  constructor(wrapper) {
    this._objectId = wrapper.readInteger();
    this._value = wrapper.readInteger();
  }
  get objectId() {
    return this._objectId;
  }
  get value() {
    return this._value;
  }
};
