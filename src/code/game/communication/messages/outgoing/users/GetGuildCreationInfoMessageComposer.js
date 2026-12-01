var GetGuildCreationInfoMessageComposer = class {
  static {
    __name(this, "GetGuildCreationInfoMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
