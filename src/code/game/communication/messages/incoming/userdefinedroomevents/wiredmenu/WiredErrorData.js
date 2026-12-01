var WiredErrorData = class {
  static {
    __name(this, "WiredErrorData");
  }
  _category;
  _errorId;
  _errorName;
  _msSinceLastOccurrence;
  _throwCount;
  constructor(e) {
    this._errorId = e.readInteger();
    this._errorName = e.readString();
    this._category = e.readString();
    this._throwCount = e.readInteger();
    this._msSinceLastOccurrence = e.readLong();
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
