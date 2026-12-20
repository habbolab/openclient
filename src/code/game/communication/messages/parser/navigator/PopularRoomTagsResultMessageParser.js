var PopularRoomTagsResultMessageParser = class {
  static {
    __name(this, "PopularRoomTagsResultMessageParser");
  }
  _data = null;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._data = new PopularRoomTagsData(wrapper);
    return true;
  }
  get data() {
    return this._data;
  }
};
