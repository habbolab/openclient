var AchievementsScoreMessageParser = class {
  static {
    __name(this, "AchievementsScoreMessageParser");
  }
  _score = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._score = e.readInteger();
    return true;
  }
  get score() {
    return this._score;
  }
};
