var ModeratorInitMessageParser = class {
  static {
    __name(this, "ModeratorInitMessageParser");
  }
  _data = null;
  get data() {
    return this._data;
  }
  flush() {
    this._data?.dispose();
    this._data = null;
    return true;
  }
  parse(wrapper) {
    this._data = new ModeratorInitData(wrapper);
    return true;
  }
};
