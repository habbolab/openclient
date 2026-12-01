var TreasureHuntFirstWinnerMessageParser = class {
  static {
    __name(this, "TreasureHuntFirstWinnerMessageParser");
  }
  _winnerInfo = null;
  flush() {
    this._winnerInfo = null;
    return true;
  }
  parse(e) {
    this._winnerInfo = new TreasureHuntWinnerInfo(e);
    return true;
  }
  get winnerInfo() {
    return this._winnerInfo;
  }
};
