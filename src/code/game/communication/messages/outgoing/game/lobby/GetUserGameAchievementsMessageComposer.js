var GetUserGameAchievementsMessageComposer = class {
  static {
    __name(this, "GetUserGameAchievementsMessageComposer");
  }
  constructor(gameTypeId) {
    this._gameTypeId = gameTypeId;
  }
  getMessageArray() {
    return [this._gameTypeId];
  }
  dispose() {}
};
