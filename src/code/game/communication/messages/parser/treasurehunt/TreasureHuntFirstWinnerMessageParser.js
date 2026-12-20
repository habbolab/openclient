var TreasureHuntFirstWinnerMessageParser = class {
  static {
    __name(this, "TreasureHuntFirstWinnerMessageParser");
  }
  _winnerInfo = null;
  flush() {
    this._winnerInfo = null;
    return true;
  }
  parse(wrapper) {
    this._winnerInfo = new TreasureHuntWinnerInfo(wrapper);
    return true;
  }
  get winnerInfo() {
    return this._winnerInfo;
  }
};
