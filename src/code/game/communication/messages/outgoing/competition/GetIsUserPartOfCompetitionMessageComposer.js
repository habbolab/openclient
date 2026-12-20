var GetIsUserPartOfCompetitionMessageComposer = class {
  static {
    __name(this, "GetIsUserPartOfCompetitionMessageComposer");
  }
  _data = [];
  constructor(goalCode) {
    this._data.push(goalCode);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
