var VariableLeaderboardChoiceData = class {
  static {
    __name(this, "VariableLeaderboardChoiceData");
  }
  _variableId;
  _displayName;
  constructor(variableId, displayName) {
    this._variableId = variableId == null ? null : String(variableId);
    this._displayName = displayName == null ? null : String(displayName);
  }
  get variableId() {
    return this._variableId;
  }
  get displayName() {
    return this._displayName;
  }
};
