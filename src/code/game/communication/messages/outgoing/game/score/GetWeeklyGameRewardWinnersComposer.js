var GetWeeklyGameRewardWinnersComposer = class {
  static {
    __name(this, "GetWeeklyGameRewardWinnersComposer");
  }
  _data = [];
  constructor(gameTypeId) {
    this._data.push(gameTypeId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
