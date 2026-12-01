var CommunityGoalHallOfFame = class {
  static {
    __name(this, "CommunityGoalHallOfFame");
  }
  _goalCode;
  _hof = [];
  constructor(e) {
    this._goalCode = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._hof?.push(new HallOfFameEntryData(e));
  }
  dispose() {
    this._hof = null;
  }
  get disposed() {
    return this._hof == null;
  }
  get hof() {
    return this._hof;
  }
  get goalCode() {
    return this._goalCode;
  }
};
