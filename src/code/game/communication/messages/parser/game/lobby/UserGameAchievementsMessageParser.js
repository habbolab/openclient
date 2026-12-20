var UserGameAchievementsMessageParser = class {
  static {
    __name(this, "UserGameAchievementsMessageParser");
  }
  _gameTypeId = 0;
  _achievements = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._gameTypeId = wrapper.readInteger();
    this._achievements = new AchievementsMessageParser();
    this._achievements.parse(wrapper);
    return true;
  }
  get gameTypeId() {
    return this._gameTypeId;
  }
  get achievements() {
    return this._achievements?.achievements ?? [];
  }
  get defaultCategory() {
    return this._achievements?.defaultCategory ?? "";
  }
};
