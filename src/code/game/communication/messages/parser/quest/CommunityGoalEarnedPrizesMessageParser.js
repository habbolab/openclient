var CommunityGoalEarnedPrizesMessageParser = class {
  static {
    __name(this, "CommunityGoalEarnedPrizesMessageParser");
  }
  _prizes = [];
  get prizes() {
    return this._prizes;
  }
  flush() {
    this._prizes = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._prizes.push(new PrizeData(wrapper));
    return true;
  }
};
