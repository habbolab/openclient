var MyGuildBasesSearchMessageComposer = class {
  static {
    __name(this, "MyGuildBasesSearchMessageComposer");
  }
  _data = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
