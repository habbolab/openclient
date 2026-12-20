var CommunityGoalHallOfFame = class {
  static {
    __name(this, "CommunityGoalHallOfFame");
  }
  _goalCode;
  _hof = [];
  constructor(wrapper) {
    this._goalCode = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._hof?.push(new HallOfFameEntryData(wrapper));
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
