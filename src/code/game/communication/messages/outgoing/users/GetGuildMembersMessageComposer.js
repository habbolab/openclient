var GetGuildMembersMessageComposer = class {
  static {
    __name(this, "GetGuildMembersMessageComposer");
  }
  static LEVEL_ADMINS = 1;
  static LEVEL_ALL = 0;
  static LEVEL_PENDING = 2;
  _data = [];
  constructor(e, t, r, a) {
    this._data.push(e);
    this._data.push(t);
    this._data.push(r);
    this._data.push(a);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
