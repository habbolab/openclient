var VariableLeaderboardChoice = class {
  static {
    __name(this, "VariableLeaderboardChoice");
  }
  _variableId;
  _technicalName;
  _persistent;
  _hasValue;
  _applicableLevelUpCount;
  constructor(wrapper) {
    this._variableId = wrapper.readString();
    this._technicalName = wrapper.readString();
    this._persistent = wrapper.readBoolean();
    this._hasValue = wrapper.readBoolean();
    this._applicableLevelUpCount = wrapper.readInteger();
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
