var CompetitionRoomsDataMessageParser = class {
  static {
    __name(this, "CompetitionRoomsDataMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(e) {
    this._data = new CompetitionRoomsData(e);
    return true;
  }
  get data() {
    return this._data;
  }
};
