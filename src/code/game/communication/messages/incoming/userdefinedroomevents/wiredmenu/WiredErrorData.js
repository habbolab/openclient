var WiredErrorData = class {
  static {
    __name(this, "WiredErrorData");
  }
  _category;
  _errorId;
  _errorName;
  _msSinceLastOccurrence;
  _throwCount;
  constructor(wrapper) {
    this._errorId = wrapper.readInteger();
    this._errorName = wrapper.readString();
    this._category = wrapper.readString();
    this._throwCount = wrapper.readInteger();
    this._msSinceLastOccurrence = wrapper.readLong();
  }
  get errorId() {
    return this._errorId;
  }
  get errorName() {
    return this._errorName;
  }
  get category() {
    return this._category;
  }
  get throwCount() {
    return this._throwCount;
  }
  get msSinceLastOccurrence() {
    return this._msSinceLastOccurrence;
  }
};
