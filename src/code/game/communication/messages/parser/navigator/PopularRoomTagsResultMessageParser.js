var PopularRoomTagsResultMessageParser = class {
  static {
    __name(this, "PopularRoomTagsResultMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(e) {
    this._data = new PopularRoomTagsData(e);
    return true;
  }
  get data() {
    return this._data;
  }
};
