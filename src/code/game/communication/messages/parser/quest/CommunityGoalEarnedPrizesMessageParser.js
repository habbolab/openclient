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
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._prizes.push(new PrizeData(e));
    return true;
  }
};
