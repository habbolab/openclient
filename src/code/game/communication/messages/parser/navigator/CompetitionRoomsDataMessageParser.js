var CompetitionRoomsDataMessageParser = class {
  static {
    __name(this, "CompetitionRoomsDataMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new CompetitionRoomsData(wrapper);
    return true;
  }
  get data() {
    return this._data;
  }
};
