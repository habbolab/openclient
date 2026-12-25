var GetWeeklyCompetitiveLeaderboardComposer = class {
  static {
    __name(this, "GetWeeklyCompetitiveLeaderboardComposer");
  }
  _data = [];
  constructor(gameTypeId, unknownArgument) {
    this._data.push(gameTypeId);
    this._data.push(unknownArgument);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
