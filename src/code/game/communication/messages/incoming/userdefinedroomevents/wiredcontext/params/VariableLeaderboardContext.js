var VariableLeaderboardContext = class {
  static {
    __name(this, "VariableLeaderboardContext");
  }
  _overlayInstanceId;
  _physicalTileX;
  _physicalTileY;
  _totalCandidateCount;
  _choices;
  constructor(e) {
    this._overlayInstanceId = e.readInteger();
    this._physicalTileX = e.readInteger();
    this._physicalTileY = e.readInteger();
    this._totalCandidateCount = e.readInteger();
    let t = e.readInteger();
    this._choices = [];
    for (let r = 0; r < t; r++) this._choices.push(new VariableLeaderboardChoice(e));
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
