var VariableLeaderboardContext = class {
  static {
    __name(this, "VariableLeaderboardContext");
  }
  _overlayInstanceId;
  _physicalTileX;
  _physicalTileY;
  _totalCandidateCount;
  _choices;
  constructor(wrapper) {
    this._overlayInstanceId = wrapper.readInteger();
    this._physicalTileX = wrapper.readInteger();
    this._physicalTileY = wrapper.readInteger();
    this._totalCandidateCount = wrapper.readInteger();
    let count = wrapper.readInteger();
    this._choices = [];
    for (let i = 0; i < count; i++) this._choices.push(new VariableLeaderboardChoice(wrapper));
  }
  get published() {
    return this._overlayInstanceId > 0;
  }
  get overlayInstanceId() {
    return this._overlayInstanceId;
  }
  get physicalTileX() {
    return this._physicalTileX;
  }
  get physicalTileY() {
    return this._physicalTileY;
  }
  get totalCandidateCount() {
    return this._totalCandidateCount;
  }
  get choices() {
    return this._choices.slice();
  }
};
