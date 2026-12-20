var SubmitRoomToCompetitionMessageComposer = class {
  static {
    __name(this, "SubmitRoomToCompetitionMessageComposer");
  }
  static CONFIRM_LEVEL_COMMIT = 3;
  static CONFIRM_LEVEL_NOT_ACCEPTED = 0;
  static CONFIRM_LEVEL_NOT_CONFIRMED = 2;
  static CONFIRM_LEVEL_NOT_SUBMITTED = 1;
  _data = [];
  constructor(goalCode, confirmLevel) {
    this._data.push(goalCode);
    this._data.push(confirmLevel);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
