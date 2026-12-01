var GetIsUserPartOfCompetitionMessageComposer = class {
  static {
    __name(this, "GetIsUserPartOfCompetitionMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
