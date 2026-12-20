var WiredVariableStorageParameter = class {
  static {
    __name(this, "WiredVariableStorageParameter");
  }
  _creationTime;
  _creationTimeStr;
  _lastUpdateTime;
  _lastUpdateTimeStr;
  _value;
  _variableId;
  constructor(wrapper, hasVariableId = false) {
    this._variableId = hasVariableId ? wrapper.readString() : null;
    this._value = wrapper.readInteger();
    this._creationTime = wrapper.readLong();
    this._creationTimeStr = wrapper.readString();
    this._lastUpdateTime = wrapper.readLong();
    this._lastUpdateTimeStr = wrapper.readString();
  }
  get variableId() {
    return this._variableId;
  }
  get value() {
    return this._value;
  }
  get creationTime() {
    return this._creationTime;
  }
  get creationTimeStr() {
    return this._creationTimeStr;
  }
  get lastUpdateTime() {
    return this._lastUpdateTime;
  }
  get lastUpdateTimeStr() {
    return this._lastUpdateTimeStr;
  }
};
