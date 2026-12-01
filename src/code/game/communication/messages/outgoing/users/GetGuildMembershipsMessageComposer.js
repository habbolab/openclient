var GetGuildMembershipsMessageComposer = class {
  static {
    __name(this, "GetGuildMembershipsMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
