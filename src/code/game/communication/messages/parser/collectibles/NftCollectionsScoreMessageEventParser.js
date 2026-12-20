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
  parse(wrapper) {
    this._score = wrapper.readInteger();
    this._highestScore = wrapper.readInteger();
    this._level = wrapper.readInteger();
    return true;
  }
};
