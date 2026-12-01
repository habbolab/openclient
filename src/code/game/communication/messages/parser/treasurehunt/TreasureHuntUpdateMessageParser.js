var TreasureHuntUpdateMessageParser = class {
  static {
    __name(this, "TreasureHuntUpdateMessageParser");
  }
  _huntId = null;
  _stepsCompleted = 0;
  _totalSteps = 0;
  _isCompleted = false;
  flush() {
    this._huntId = null;
    this._stepsCompleted = 0;
    this._totalSteps = 0;
    this._isCompleted = false;
    return true;
  }
  parse(e) {
    this._huntId = e.readString();
    this._stepsCompleted = e.readInteger();
    this._totalSteps = e.readInteger();
    this._isCompleted = e.readBoolean();
    return true;
  }
  get huntId() {
    return this._huntId;
  }
  get stepsCompleted() {
    return this._stepsCompleted;
  }
  get totalSteps() {
    return this._totalSteps;
  }
  get isCompleted() {
    return this._isCompleted;
  }
};
