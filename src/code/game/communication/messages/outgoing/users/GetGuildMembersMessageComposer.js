var GetGuildMembersMessageComposer = class {
  static {
    __name(this, "GetGuildMembersMessageComposer");
  }
  static LEVEL_ADMINS = 1;
  static LEVEL_ALL = 0;
  static LEVEL_PENDING = 2;
  _data = [];
  constructor(groupId, pageIndex, searchString, levelId) {
    this._data.push(groupId);
    this._data.push(pageIndex);
    this._data.push(searchString);
    this._data.push(levelId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
