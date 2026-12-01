var GetUserGameAchievementsMessageComposer = class {
  static {
    __name(this, "GetUserGameAchievementsMessageComposer");
  }
  constructor(e) {
    this._gameTypeId = e;
  }
  getMessageArray() {
    return [this._gameTypeId];
  }
  dispose() {}
};
