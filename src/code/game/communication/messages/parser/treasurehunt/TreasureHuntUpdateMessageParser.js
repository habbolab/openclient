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
  parse(wrapper) {
    this._huntId = wrapper.readString();
    this._stepsCompleted = wrapper.readInteger();
    this._totalSteps = wrapper.readInteger();
    this._isCompleted = wrapper.readBoolean();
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
