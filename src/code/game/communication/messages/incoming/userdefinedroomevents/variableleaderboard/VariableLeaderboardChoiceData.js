var VariableLeaderboardChoiceData = class {
  static {
    __name(this, "VariableLeaderboardChoiceData");
  }
  _variableId;
  _displayName;
  constructor(e, t) {
    this._variableId = e == null ? null : String(e);
    this._displayName = t == null ? null : String(t);
  }
  get variableId() {
    return this._variableId;
  }
  get displayName() {
    return this._displayName;
  }
};
