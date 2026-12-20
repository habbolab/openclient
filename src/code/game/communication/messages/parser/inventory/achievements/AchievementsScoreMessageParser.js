var AchievementsScoreMessageParser = class {
  static {
    __name(this, "AchievementsScoreMessageParser");
  }
  _score = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._score = wrapper.readInteger();
    return true;
  }
  get score() {
    return this._score;
  }
};
