var NftCollectionsScoreMessageEventParser = class {
  static {
    __name(this, "NftCollectionsScoreMessageEventParser");
  }
  _score = 0;
  _highestScore = 0;
  _level = 0;
  get score() {
    return this._score;
  }
  get highestScore() {
    return this._highestScore;
  }
  get level() {
    return this._level;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._score = e.readInteger();
    this._highestScore = e.readInteger();
    this._level = e.readInteger();
    return true;
  }
};
