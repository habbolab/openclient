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
  constructor(e, t = false) {
    this._variableId = t ? e.readString() : null;
    this._value = e.readInteger();
    this._creationTime = e.readLong();
    this._creationTimeStr = e.readString();
    this._lastUpdateTime = e.readLong();
    this._lastUpdateTimeStr = e.readString();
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
