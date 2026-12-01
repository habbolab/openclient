var PhotoCompetitionMessageComposer = class {
  static {
    __name(this, "PhotoCompetitionMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
