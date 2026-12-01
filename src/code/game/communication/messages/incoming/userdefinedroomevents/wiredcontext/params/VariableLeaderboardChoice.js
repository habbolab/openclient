var VariableLeaderboardChoice = class {
  static {
    __name(this, "VariableLeaderboardChoice");
  }
  _variableId;
  _technicalName;
  _persistent;
  _hasValue;
  _applicableLevelUpCount;
  constructor(e) {
    this._variableId = e.readString();
    this._technicalName = e.readString();
    this._persistent = e.readBoolean();
    this._hasValue = e.readBoolean();
    this._applicableLevelUpCount = e.readInteger();
  }
  get variableId() {
    return this._variableId;
  }
  get technicalName() {
    return this._technicalName;
  }
  get persistent() {
    return this._persistent;
  }
  get hasValue() {
    return this._hasValue;
  }
  get applicableLevelUpCount() {
    return this._applicableLevelUpCount;
  }
};
