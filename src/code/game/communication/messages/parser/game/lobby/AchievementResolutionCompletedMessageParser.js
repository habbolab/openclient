var AchievementResolutionCompletedMessageParser = class {
  static {
    __name(this, "AchievementResolutionCompletedMessageParser");
  }
  _stuffCode = "";
  _badgeCode = "";
  flush() {
    this._stuffCode = "";
    this._badgeCode = "";
    return true;
  }
  parse(e) {
    this._stuffCode = e.readString();
    this._badgeCode = e.readString();
    return true;
  }
  get stuffCode() {
    return this._stuffCode;
  }
  get badgeCode() {
    return this._badgeCode;
  }
};
